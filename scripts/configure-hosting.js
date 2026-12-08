import { writeFile } from 'node:fs/promises';
import { deploymentHeaders } from './security-headers.js';
await writeFile('_headers', '/*\n' + Object.entries(deploymentHeaders).map(([key, value]) => `  ${key}: ${value}`).join('\n') + '\n');
await writeFile('vercel.json', JSON.stringify({
  $schema: 'https://openapi.vercel.sh/vercel.json',
  buildCommand: 'npm run build', outputDirectory: 'dist',
  headers: [{ source: '/(.*)', headers: Object.entries(deploymentHeaders).map(([key, value]) => ({ key, value })) }]
}, null, 2) + '\n');
