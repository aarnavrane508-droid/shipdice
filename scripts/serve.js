import { createServer } from 'node:http';
import { createHandler } from './server-handler.js';
const server = createServer(createHandler(process.argv.includes('--dist') ? 'dist' : '.'));
server.requestTimeout = 10_000;
server.headersTimeout = 10_000;
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => console.log(`ShipDice: http://127.0.0.1:${server.address().port}`));
