import http from 'http';
import fs from 'fs';

const OLLAMA_URL = 'http://localhost:11434';
const PROMPT = 'Explain recursion in one paragraph.';
const ITERATIONS = 2;
const RESULTS_FILE = 'benchmark-results.json';

function ollamaRequest(model, prompt) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ model, prompt, stream: true, options: { num_gpu: 0 } });
    const startTime = Date.now();
    let data = '';
    let firstTokenTime = null;
    let tokens = 0;

    const req = http.request(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }, (res) => {
      res.on('data', chunk => {
        data += chunk.toString();
        const now = Date.now();
        if (!firstTokenTime) firstTokenTime = now;
        try {
          const parsed = JSON.parse(chunk.toString());
          if (parsed.response) tokens += (parsed.response.match(/\S+/g) || []).length;
        } catch {}
      });

      res.on('end', () => {
        const totalTime = Date.now() - startTime;
        let fullResponse = '';
        const lines = data.split('\n').filter(l => l.trim());
        lines.forEach(line => {
          try {
            const parsed = JSON.parse(line);
            if (parsed.response) fullResponse += parsed.response;
          } catch {}
        });
        const wordCount = (fullResponse.match(/\S+/g) || []).length;
        const evalCount = lines.length > 0 ? JSON.parse(lines[lines.length - 1]).eval_count : 0;
        resolve({
          totalTime,
          firstTokenTime: firstTokenTime ? firstTokenTime - startTime : null,
          tokensPerSecond: tokens > 0 ? +(tokens / (totalTime / 1000)).toFixed(2) : 0,
          wordCount,
          evalCount,
        });
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function getModels() {
  return new Promise((resolve, reject) => {
    http.get(`${OLLAMA_URL}/api/tags`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data).models));
    }).on('error', reject);
  });
}

function saveResult(result) {
  let results = [];
  if (fs.existsSync(RESULTS_FILE)) {
    results = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
  }
  const idx = results.findIndex(r => r.name === result.name);
  if (idx >= 0) results[idx] = result;
  else results.push(result);
  fs.writeFileSync(RESULTS_FILE, JSON.stringify(results, null, 2));
  console.log('  saved to', RESULTS_FILE);
}

function loadResults() {
  if (fs.existsSync(RESULTS_FILE)) {
    return JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
  }
  return [];
}

async function run() {
  const models = await getModels();
  const done = loadResults();
  const doneNames = new Set(done.map(r => r.name));

  console.log(`Found ${models.length} models, ${done.length} already done\n`);

  for (const model of models) {
    if (doneNames.has(model.name)) {
      console.log(`SKIP ${model.name} (already done)`);
      continue;
    }

    console.log(`TESTING ${model.name} (${(model.size / 1024 / 1024 / 1024).toFixed(1)} GB)...`);
    const times = [];

    for (let i = 0; i < ITERATIONS; i++) {
      try {
        const result = await ollamaRequest(model.name, PROMPT);
        times.push(result);
        process.stdout.write('.');
      } catch (err) {
        console.error(`\n  Error iteration ${i + 1}: ${err.message}`);
      }
      await new Promise(r => setTimeout(r, 500));
    }

    if (times.length === 0) {
      console.log(' FAILED - will retry next run');
      continue;
    }

    const avgTotalTime = Math.round(times.reduce((a, b) => a + b.totalTime, 0) / times.length);
    const avgFirstToken = times.filter(t => t.firstTokenTime !== null)
      .reduce((a, b) => a + b.firstTokenTime, 0) / times.filter(t => t.firstTokenTime !== null).length;
    const avgTokensPerSec = +(times.reduce((a, b) => a + b.tokensPerSecond, 0) / times.length).toFixed(2);
    const avgWords = Math.round(times.reduce((a, b) => a + b.wordCount, 0) / times.length);
    const avgEvalCount = Math.round(times.reduce((a, b) => a + b.evalCount, 0) / times.length);

    const result = {
      name: model.name,
      size: model.size,
      avgTotalTime,
      avgFirstToken: Math.round(avgFirstToken),
      avgTokensPerSec: avgTokensPerSec,
      avgWords,
      avgEvalCount,
    };

    saveResult(result);
    console.log(` done (${avgTotalTime}ms)`);
  }

  printResults();
}

function printResults() {
  const results = loadResults();
  if (results.length === 0) return;

  results.sort((a, b) => b.avgTokensPerSec - a.avgTokensPerSec);

  console.log('\n\n=== BENCHMARK RESULTS ===\n');
  console.log('Rank   Model                                 Size      TTFT      Total     Tok/s     Words    Evals');
  console.log('-----  ------------------------------------  --------  --------  --------  --------  ------   -------');

  results.forEach((r, i) => {
    const sizeGB = (r.size / 1024 / 1024 / 1024).toFixed(1);
    console.log(
      (i + 1 + '.').padEnd(6) +
      r.name.padEnd(37) +
      (sizeGB + ' GB').padEnd(11) +
      (r.avgFirstToken + ' ms').padEnd(11) +
      (r.avgTotalTime + ' ms').padEnd(11) +
      String(r.avgTokensPerSec).padEnd(11) +
      String(r.avgWords).padEnd(9) +
      String(r.avgEvalCount)
    );
  });

  console.log('\nLegend: TTFT=Time to First Token (lower=better), Total=Total time, Tok/s=Throughput (higher=better)');
}

run().catch(console.error);
