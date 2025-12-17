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

All scripts are interactive - they prompt for chain selection and required parameters.

### Supply

Deposit tokens as collateral to Aave.

```bash
bun run supply
```

**Example session:**
```
=== Aave Supply ===

Select chain:
1. Arbitrum (default)
2. Ethereum
3. Optimism
4. Polygon
5. Base
6. Avalanche
Chain [1]: 1
Using Arbitrum

Wallet: 0xYourWalletAddress

Enter market address: 0x82aF49447D8a07e3bd95BD0d56f35241523fBab1
Enter amount (native ETH): 0.1

Supplying 0.1 to market 0x82aF49447D8a07e3bd95BD0d56f35241523fBab1...
Success: { transactionHash: '0x...', status: 'success' }
```

### Borrow

Borrow tokens against your collateral.

```bash
bun run borrow
```

**Example session:**
```
=== Aave Borrow ===

Select chain:
1. Arbitrum (default)
2. Ethereum
...
Chain [1]: 1
Using Arbitrum

Wallet: 0xYourWalletAddress

Enter market address: 0xaf88d065e77c8cC2239327C5EDb3A432268e5831
Enter amount: 100

Borrowing 100 from market 0xaf88d065e77c8cC2239327C5EDb3A432268e5831...
Success: { transactionHash: '0x...', status: 'success' }
```

### Repay

Repay borrowed tokens.

```bash
bun run repay
```

**Example session:**
```
=== Aave Repay ===

Select chain:
...
Chain [1]: 1
Using Arbitrum

Wallet: 0xYourWalletAddress

Enter market address: 0xaf88d065e77c8cC2239327C5EDb3A432268e5831
Enter amount to repay: 50

Repaying 50 to market 0xaf88d065e77c8cC2239327C5EDb3A432268e5831...
Success: { transactionHash: '0x...', status: 'success' }
```

### Withdraw

Withdraw supplied tokens from Aave.

```bash
bun run withdraw
```

**Example session:**
```
=== Aave Withdraw ===

Select chain:
...
Chain [1]: 1
Using Arbitrum

Wallet: 0xYourWalletAddress

Enter market address: 0x82aF49447D8a07e3bd95BD0d56f35241523fBab1
Enter amount to withdraw: 0.05

Withdrawing 0.05 from market 0x82aF49447D8a07e3bd95BD0d56f35241523fBab1...
Success: { transactionHash: '0x...', status: 'success' }
```

## Supported Chains

| # | Chain     |
|---|-----------|
| 1 | Arbitrum  |
| 2 | Ethereum  |
| 3 | Optimism  |
| 4 | Polygon   |
| 5 | Base      |
| 6 | Avalanche |

## Common Addresses

### Arbitrum
| Contract  | Address |
|-----------|---------|
| Aave Pool | `0x794a61358D6845594F94dc1DB02A252b5b4814aD` |
| USDC      | `0xaf88d065e77c8cC2239327C5EDb3A432268e5831` |
| WETH      | `0x82aF49447D8a07e3bd95BD0d56f35241523fBab1` |

### Ethereum
| Contract  | Address |
|-----------|---------|
| Aave Pool | `0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2` |
| USDC      | `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48` |
| WETH      | `0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2` |

## Typical Workflow

1. **Supply collateral** (e.g., WETH):
   ```bash
   bun run supply
   # Enter WETH market address, amount in ETH
   ```

2. **Borrow against collateral** (e.g., USDC):
   ```bash
   bun run borrow
   # Enter USDC market address, amount to borrow
   ```

3. **Repay loan**:
   ```bash
   bun run repay
   # Enter USDC market address, amount to repay
   ```

4. **Withdraw collateral**:
   ```bash
   bun run withdraw
   # Enter WETH market address, amount to withdraw
   ```

## Dependencies

- `@aave/client` - Aave SDK
- `viem` - Ethereum library
- `bun` - JavaScript runtime
