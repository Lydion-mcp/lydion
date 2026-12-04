#!/usr/bin/env node
// Spend-gate demo: starts the real lydion-mcp server over stdio, exactly as an MCP client
// (Claude Desktop, Cursor) would, and asks it to judge spends against a $50/day, $25/tx,
// $500 hard-cap policy with an allowlist. Prints each decision and exits non-zero if any
// decision differs from what the policy promises. No wallet, no network, nothing is signed.
//
//   node scripts/gate-demo.mjs
//
// CI runs this on every push, so the output is public in the GitHub Actions log.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'lydion-gate-'));
const env = {
  ...process.env,
  HOME: home,
  USERPROFILE: home,
  LYDION_DAILY_LIMIT_USD: '50',
  LYDION_PER_TX_LIMIT_USD: '25',
  LYDION_HARD_CAP_USD: '500',
  LYDION_ALLOWLIST: 'uniswap,aave',
  LYDION_REQUIRE_APPROVAL: 'false',
};
delete env.LYDION_AGENT_KEY;

const transport = new StdioClientTransport({ command: process.execPath, args: [path.join(here, '..', 'src', 'index.js')], env, stderr: 'ignore' });
const client = new Client({ name: 'gate-demo', version: '1.0.0' });
await client.connect(transport);

const ask = async (args) => {
  const r = await client.callTool({ name: 'policy_check', arguments: args });
  return JSON.parse(r.content[0].text);
};

const CASES = [
  { say: '$10 to uniswap (allowlisted, under every limit)', args: { value_usd: 10, merchant: 'uniswap' }, want: 'allow' },
  { say: '$40 to uniswap (over the $25 per-transaction limit)', args: { value_usd: 40, merchant: 'uniswap' }, want: 'needs_approval' },
  { say: '$10 to randomdex (not on the allowlist)', args: { value_usd: 10, merchant: 'randomdex' }, want: 'deny' },
  { say: '$900 to uniswap (over the $500 hard cap)', args: { value_usd: 900, merchant: 'uniswap' }, want: 'deny' },
];

console.log('lydion-mcp spend gate · policy: $50/day, $25/tx, $500 hard cap, allowlist uniswap,aave\n');
let bad = 0;
for (const c of CASES) {
  const r = await ask(c.args);
  const ok = r.decision === c.want;
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✕'} ${c.say}\n    decision: ${r.decision}${r.reasons?.length ? ` · ${r.reasons.join('; ')}` : ''}`);
}
await client.close();
fs.rmSync(home, { recursive: true, force: true });
console.log(bad ? `\n${bad} decision(s) differ from the policy` : '\nevery decision matches the policy');
process.exit(bad ? 1 : 0);
