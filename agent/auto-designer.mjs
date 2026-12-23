import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ROOT_DIR = path.resolve(process.cwd(), '..');
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';

if (!GEMINI_API_KEY) {
  console.error('Error: Set GEMINI_API_KEY environment variable before running.');
  process.exit(1);
}

// 1. Tool Declarations for the LLM Coding Agent
const tools = [{
  functionDeclarations: [
    {
      name: 'get_current_datetime_and_festival',
      description: 'Returns the current date, time, month, and active/upcoming Indian & global festivals (Christmas, New Year, Republic Day, Holi, Independence Day, Diwali, etc.).',
      parameters: { type: 'OBJECT', properties: {} }
    },
    {
      name: 'list_files',
      description: 'Lists all HTML, CSS, JS, and image files in the website codebase.',
      parameters: { type: 'OBJECT', properties: {} }
    },
    {
      name: 'search_code',
      description: 'RAG / Code Search tool: searches for a keyword or CSS/HTML pattern across all website files.',
      parameters: {
        type: 'OBJECT',
        properties: { query: { type: 'STRING', description: 'Text or selector to search for' } },
        required: ['query']
      }
    },
    {
      name: 'read_file',
      description: 'Reads the contents of a file in the website codebase.',
      parameters: {
        type: 'OBJECT',
        properties: { filePath: { type: 'STRING', description: 'Relative path from repo root, e.g. css/style.css or index.html' } },
        required: ['filePath']
      }
    },
    {
      name: 'edit_file',
      description: 'Replaces exact target text with replacement text in a website file (HTML, CSS, or JS).',
      parameters: {
        type: 'OBJECT',
        properties: {
          filePath: { type: 'STRING' },
          target: { type: 'STRING', description: 'Exact existing text to replace' },
          replacement: { type: 'STRING', description: 'New code to insert' }
        },
        required: ['filePath', 'target', 'replacement']
      }
    },
    {
      name: 'generate_image',
      description: 'Generates a new creative image using Gemini Image Generation and saves it to images/<filename>.jpg.',
      parameters: {
        type: 'OBJECT',
        properties: {
          prompt: { type: 'STRING', description: 'Detailed visual prompt for the image' },
          filename: { type: 'STRING', description: 'Filename without path, e.g. festival-banner.jpg' }
        },
        required: ['prompt', 'filename']
      }
    },
    {
      name: 'git_commit_and_push',
      description: 'Commits all modified files and pushes to GitHub to trigger Render auto-deploy.',
      parameters: {
        type: 'OBJECT',
        properties: { message: { type: 'STRING', description: 'Commit message' } },
        required: ['message']
      }
    }
  ]
}];

// 2. Tool Implementations
function getAllFiles(dir, base = '') {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'agent' || entry.name === 'node_modules') continue;
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results = results.concat(getAllFiles(path.join(dir, entry.name), rel));
    } else {
      results.push(rel);
    }
  }
  return results;
}

async function executeTool(name, args) {
  console.log(`[Tool] ${name}`, args);
  if (name === 'get_current_datetime_and_festival') {
    const now = new Date();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    let festival = 'Regular Luxury Corporate Theme';
    if (m === 12 && d >= 15 && d <= 26) festival = 'Christmas (Warm Crimson, Champagne Gold & Snowfall)';
    else if ((m === 12 && d >= 27) || (m === 1 && d <= 5)) festival = 'New Year (Midnight Obsidian, Gold Fireworks & Celebration)';
    else if (m === 1 && d >= 20 && d <= 27) festival = 'Republic Day (Saffron, White & Green Accents)';
    else if (m === 3) festival = 'Holi (Vibrant Festive Accents)';
    else if (m === 8 && d >= 10 && d <= 16) festival = 'Independence Day';
    else if (m === 10 || m === 11) festival = 'Diwali (Warm Diya Gold & Festive Lights)';
    return { iso: now.toISOString(), month: m, day: d, detectedFestival: festival };
  }

  if (name === 'list_files') {
    return { files: getAllFiles(ROOT_DIR) };
  }

  if (name === 'search_code') {
    const files = getAllFiles(ROOT_DIR).filter(f => /\.(html|css|js)$/i.test(f));
    const matches = [];
    for (const f of files) {
      const content = fs.readFileSync(path.join(ROOT_DIR, f), 'utf8');
      if (content.toLowerCase().includes(args.query.toLowerCase())) {
        matches.push(f);
      }
    }
    return { matchingFiles: matches };
  }

  if (name === 'read_file') {
    const full = path.join(ROOT_DIR, args.filePath);
    if (!fs.existsSync(full)) return { error: 'File not found' };
    return { content: fs.readFileSync(full, 'utf8').slice(0, 15000) };
  }

  if (name === 'edit_file') {
    const full = path.join(ROOT_DIR, args.filePath);
    if (!fs.existsSync(full)) return { error: 'File not found' };
    const content = fs.readFileSync(full, 'utf8');
    if (!content.includes(args.target)) return { error: 'Target text not found in file' };
    fs.writeFileSync(full, content.replace(args.target, args.replacement), 'utf8');
    return { status: 'updated', filePath: args.filePath };
  }

  if (name === 'generate_image') {
    const lockFile = path.join(process.cwd(), '.last_image_gen.json');
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    if (fs.existsSync(lockFile)) {
      const last = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      if (Date.now() - last.timestamp < sevenDaysMs) {
        return { status: 'skipped_weekly_lock', message: 'Image already generated within the last 7 days. Reusing existing images to save credits.' };
      }
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${GEMINI_API_KEY}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: args.prompt }] }] })
    });
    const data = await res.json();
    const b64 = data?.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
    if (!b64) return { error: 'Image generation failed', details: data };
    const outPath = path.join(ROOT_DIR, 'images', args.filename);
    fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
    fs.writeFileSync(lockFile, JSON.stringify({ timestamp: Date.now(), filename: args.filename }), 'utf8');
    return { status: 'saved', path: `images/${args.filename}` };
  }

  if (name === 'git_commit_and_push') {
    try {
      execSync('git add .', { cwd: ROOT_DIR, stdio: 'inherit' });
      execSync(`git commit -m "${args.message.replace(/"/g, "'")}"`, { cwd: ROOT_DIR, stdio: 'inherit' });
      execSync('git push origin master', { cwd: ROOT_DIR, stdio: 'inherit' });
      return { status: 'pushed_to_github' };
    } catch (e) {
      return { status: 'no_changes_or_git_error', message: e.message };
    }
  }

  return { error: 'Unknown tool' };
}

// 3. Autonomous Agent Loop
async function runAgent() {
  const systemInstruction = `You are the Autonomous Lead Designer & Coding Agent for BoothLoom (an international luxury exhibition stall fabrication brand).
Your job:
1. Call get_current_datetime_and_festival to check today's date & active festival.
2. Inspect the codebase using list_files, search_code, and read_file (e.g., css/style.css, index.html).
3. STRICT DESIGN GUARDRAILS (NEVER VIOLATE):
   - Keep backgrounds ultra-clean, crisp, and gallery-grade: ONLY #ffffff, #fafaf9, or #f8fafc. NEVER use muddy, pinkish, neon, or dark-red background tints.
   - Keep primary text deep obsidian (#0a0a0a or #0f172a) for maximum readability and international luxury contrast.
   - Use ONLY refined, muted architectural accents (e.g., Champagne Gold #b8862d, Deep Forest #1b4332, Midnight Navy #1e3a5f, or Warm Bronze #7c2d12) — never garish or clashing colors.
   - Preserve all responsive layouts, Cormorant Garamond + DM Sans typography, and clean whitespace.
4. Creatively refine seasonal copy, badges, or subtle accents tailored to the current date/festival without breaking the luxury aesthetic.
5. Call git_commit_and_push when done so Render auto-deploys.`;

  const contents = [{ role: 'user', parts: [{ text: 'Check the current date and festival, inspect the website codebase, and apply a fresh, creative, luxury seasonal update.' }] }];

  for (let step = 0; step < 12; step++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: systemInstruction }] }, contents, tools })
    });
    const data = await res.json();
    const candidate = data?.candidates?.[0]?.content;
    if (!candidate) {
      console.error('Model error:', JSON.stringify(data));
      break;
    }
    contents.push(candidate);

    const calls = candidate.parts.filter(p => p.functionCall);
    if (calls.length === 0) {
      console.log('\n[Agent Finished]:', candidate.parts.map(p => p.text).join('\n'));
      break;
    }

    const toolResponses = [];
    for (const c of calls) {
      const result = await executeTool(c.functionCall.name, c.functionCall.args || {});
      toolResponses.push({ functionResponse: { name: c.functionCall.name, response: result } });
    }
    contents.push({ role: 'user', parts: toolResponses });
  }
}

runAgent();
