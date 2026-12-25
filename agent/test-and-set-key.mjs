import { execSync } from 'child_process';

const apiKey = process.argv[2] || process.env.GEMINI_API_KEY || '';
if (!apiKey) {
  console.error('Usage: node test-and-set-key.mjs <YOUR_GEMINI_API_KEY>');
  process.exit(1);
}

async function main() {
  console.log('1. Checking available models for this API key...');
  const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
  const listData = await listRes.json();
  if (!listData.models) {
    console.error('Failed to list models:', listData);
    process.exit(1);
  }
  console.log(`Total models available: ${listData.models.length}`);
  const has31 = listData.models.some(m => m.name.includes('gemini-3.1-flash-lite'));
  console.log(`gemini-3.1-flash-lite available: ${has31}`);

  console.log('2. Testing gemini-3.1-flash-lite...');
  const testRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Say OK' }] }] })
  });
  const testData = await testRes.json();
  const reply = testData?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) {
    console.error('Test failed:', testData);
    process.exit(1);
  }
  console.log('Model reply:', reply.trim());
  console.log('3. Running Autonomous Coding Agent with gemini-3.1-flash-lite...');
  execSync('node auto-designer.mjs', {
    stdio: 'inherit',
    env: { ...process.env, GEMINI_API_KEY: apiKey, GEMINI_MODEL: 'gemini-3.1-flash-lite' }
  });
}

main();
