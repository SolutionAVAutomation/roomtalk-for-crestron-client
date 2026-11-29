#!/usr/bin/env node
/**
 * RoomTalk for Crestron client (Node/TypeScript)
 *
 * Exposes a Crestron 4-Series system to Claude over MCP. Connects to the
 * processor (or the simulator) using the text protocol in PROTOCOL.md.
 *
 * Transport is stdio (the standard way an MCP client launches a local server),
 * so NOTHING may be written to stdout except the MCP protocol itself; all
 * diagnostics go to stderr.
 */
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CrestronConnection } from "./connection.js";
import { loadConfig } from "./config.js";
import { buildServer } from "./tools.js";

const cfg = loadConfig();
const crestron = new CrestronConnection(cfg.host, cfg.port, cfg.auth, cfg.key, cfg.tls);

const server = buildServer(crestron, process.env.CRESTRON_ROOM ?? "");

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(
    `roomtalk-for-crestron: ready (target ${cfg.host}:${cfg.port}, ` +
      `${cfg.key ? "mode 2 key" : cfg.auth ? "mode 1 password" : "open"}${cfg.tls ? " + TLS" : ""})`,
  );
}

main().catch((e) => {
  console.error("roomtalk-for-crestron: fatal", e);
  process.exit(1);
});
