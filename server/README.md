<p align="center"><img src="https://raw.githubusercontent.com/lydion-mcp/lydion/main/.github/assets/readme-hero.png" alt="Lydion" width="100%" /></p>

# lydion-mcp

**Give your agents lydion, not a private key.**

MCP server that gives Claude, Cursor and any AI agent safe, policy-guarded access to on-chain value. No API keys needed.

```json
{
  "mcpServers": {
    "lydion": {
      "command": "npx",
      "args": ["-y", "lydion-mcp"],
      "env": { "LYDION_DAILY_LIMIT_USD": "50", "LYDION_PER_TX_LIMIT_USD": "25" }
    }
  }
}
```

**25 tools.** Read-only: `get_price`, `trending_tokens`, `get_gas`, `get_balance`, `scan_token`, `check_address`, `swap_quote`, `simulate_tx`, `policy_check`, `x402_quote`, `spending_report`, `verify_ledger`. Equity Rails: `get_equity_quote`, `parity_check`, `market_hours`, `equity_policy_check`. Execution: `wallet_info`, `send_transaction`, `execute_swap`, `x402_pay`, `list_allowances`, `revoke_allowance`, `approval_status`, `list_approvals`, `list_grants`.

Every spend is simulated, checked by a policy engine enforced in code (`allow` / `needs_approval` / `deny`), and parked for your approval in Telegram when needed. The agent signs only on chains you enable (default: Base Sepolia testnet).

Chains: Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain, Avalanche, Robinhood Chain, plus Base Sepolia and Sepolia.

```bash
npx lydion-mcp init-wallet     # agent hot wallet
npx lydion-mcp approve <id>    # approve a parked spend
npx lydion-mcp grant api.example.com 20 4   # owner pre-approves up to $20 to one merchant for 4h
npx lydion-mcp doctor         # check the setup, one fix per problem
npx lydion-mcp http            # remote agents over Streamable HTTP
```

Full docs, configuration and roadmap: [github.com/lydion-mcp/lydion](https://github.com/lydion-mcp/lydion) · [Website](https://lydion.trade/) · [X](https://x.com/LydionMCP) · [Telegram](https://t.me/lydionmcp)

MIT · Not financial advice.
