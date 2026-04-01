import { startFixtureServer } from "../fixtures/serve.js";

const server = await startFixtureServer();
console.log(`Fixture server running at http://127.0.0.1:${server.port}`);
