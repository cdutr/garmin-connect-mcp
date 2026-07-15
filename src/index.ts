import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { GarminClient, hasStoredOAuth1Token } from './client';
import {
  registerActivityTools,
  registerHealthTools,
  registerTrendTools,
  registerSleepTools,
  registerBodyTools,
  registerPerformanceTools,
  registerProfileTools,
  registerRangeTools,
  registerSnapshotTools,
  registerTrainingTools,
  registerWellnessTools,
  registerChallengeTools,
  registerWriteTools,
} from './tools';

const GARMIN_EMAIL = process.env.GARMIN_EMAIL;
const GARMIN_PASSWORD = process.env.GARMIN_PASSWORD;

if (!GARMIN_EMAIL) {
  console.error(
    'Error: GARMIN_EMAIL environment variable is required.\n' +
      '  claude mcp add garmin -e GARMIN_EMAIL=you@email.com -- npx -y github:cdutr/garmin-connect-mcp',
  );
  process.exit(1);
}

// The cached OAuth1 token is long-lived and refreshes OAuth2 on its own, so the
// password is only needed to mint that first token.
if (!GARMIN_PASSWORD && !hasStoredOAuth1Token()) {
  console.error(
    'Error: no cached Garmin token found in ~/.garmin-mcp/ and GARMIN_PASSWORD is not set.\n' +
      'Run `npx -y -p github:cdutr/garmin-connect-mcp garmin-connect-mcp-setup` once to authenticate,\n' +
      'then this server runs from the cached token with no password in your MCP config.',
  );
  process.exit(1);
}

const server = new McpServer({
  name: 'garmin-connect-mcp',
  version: '1.0.0',
});

const client = new GarminClient(GARMIN_EMAIL, GARMIN_PASSWORD);

// Write tools can permanently delete Garmin activities, so they stay unregistered
// unless explicitly opted into.
const ENABLE_WRITES = process.env.GARMIN_MCP_ENABLE_WRITES === '1';

registerActivityTools(server, client);
registerHealthTools(server, client);
registerTrendTools(server, client);
registerSleepTools(server, client);
registerBodyTools(server, client);
registerPerformanceTools(server, client);
registerProfileTools(server, client);
registerRangeTools(server, client);
registerSnapshotTools(server, client);
registerTrainingTools(server, client);
registerWellnessTools(server, client);
registerChallengeTools(server, client);
if (ENABLE_WRITES) registerWriteTools(server, client);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Garmin Connect MCP server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error starting server:', error);
  process.exit(1);
});
