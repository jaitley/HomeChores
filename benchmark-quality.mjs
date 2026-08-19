import http from 'http';
import fs from 'fs';

const OLLAMA_URL = 'http://localhost:11434';
const PROMPT = 'Create a simple React component for a todo item with a checkbox and delete button. Use modern React patterns.';
const RESULTS_FILE = 'benchmark-quality.json';
const REMAINING_MODELS = [
  'phi3.5:3.8b-mini-instruct-q4_K_M',
  'llama3.1:8b-instruct-q3_K_M',
  'llama3.2:latest'
];

function ollamaRequest(model, prompt) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ model, prompt, stream: false, options: { num_gpu: 0 } });
    const startTime = Date.now();
    
    const req = http.request(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const totalTime = Date.now() - startTime;
        try {
          const parsed = JSON.parse(data);
          resolve({
            response: parsed.response || '',
            totalTime,
            evalCount: parsed.eval_count || 0,
          });
        } catch (e) {
          resolve({ response: data, totalTime, evalCount: 0 });
        }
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
      res.on('end', () => resolve(JSON.parse(data).models.map(m => m.name)));
    }).on('error', reject);
  });
}

async function run() {
  const availableModels = await getModels();
  const modelsToTest = REMAINING_MODELS.filter(m => availableModels.includes(m));
  
  if (modelsToTest.length === 0) {
    console.log('No models to test');
    return;
  }

  console.log(`Testing ${modelsToTest.length} models on web dev task...\n`);

  for (const model of modelsToTest) {
    console.log(`Testing ${model}...`);
    try {
      const result = await ollamaRequest(model, PROMPT);
      const qualityResult = {
        name: model,
        response: result.response,
        totalTime: result.totalTime,
        evalCount: result.evalCount,
        timestamp: Date.now()
      };
      
      let results = [];
      if (fs.existsSync(RESULTS_FILE)) {
        results = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
      }
      const idx = results.findIndex(r => r.name === model);
      if (idx >= 0) results[idx] = qualityResult;
      else results.push(qualityResult);
      fs.writeFileSync(RESULTS_FILE, JSON.stringify(results, null, 2));
      
      console.log(`  Done (${result.totalTime}ms, ${result.evalCount} tokens)`);
      console.log(`  Response preview: ${result.response.substring(0, 150)}...\n`);
    } catch (err) {
      console.error(`  Error: ${err.message}\n`);
    }
  }

  console.log('Results saved to', RESULTS_FILE);
}

run().catch(console.error);
