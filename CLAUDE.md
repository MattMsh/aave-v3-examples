# Hedgex Aave

Aave protocol interaction scripts for EVM chains.

## Setup

1. Install dependencies:
```bash
bun install
```

2. Create `.env` file:
```
PRIVATE_KEY=your_private_key_here
```

## Scripts

All scripts prompt for chain selection, market address, and amount.

### Chain Selection
Each script prompts to select chain (default: Arbitrum):
- Arbitrum (default)
- Ethereum
- Optimism
- Polygon
- Base
- Avalanche

### Supply
Deposit native ETH as collateral.
```bash
bun run supply
```
Inputs: chain, market address, amount (native)

### Borrow
Borrow tokens against collateral.
```bash
bun run borrow
```
Inputs: chain, market address, token address, amount

### Repay
Repay borrowed tokens.
```bash
bun run repay
```
Inputs: chain, market address, token address, amount

### Withdraw
Withdraw supplied tokens.
```bash
bun run withdraw
```
Inputs: chain, market address, token address, amount

## Common Addresses

### Arbitrum
- **Aave Pool**: `0x794a61358D6845594F94dc1DB02A252b5b4814aD`
- **USDC**: `0xaf88d065e77c8cC2239327C5EDb3A432268e5831`
- **WETH**: `0x82aF49447D8a07e3bd95BD0d56f35241523fBab1`

### Ethereum
- **Aave Pool**: `0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2`
- **USDC**: `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48`
- **WETH**: `0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2`

## Architecture

- `client.ts` - AaveClient instance
- `utils.ts` - Transaction handling (sendWith, sendTransactionAndWait)
- `shared.ts` - Wallet, readline utilities, chain selection
- `scripts/` - Interactive scripts

## Dependencies

- `@aave/client` - Aave SDK
- `viem` - Ethereum library
