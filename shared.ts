import {
  createWalletClient,
  http,
  publicActions,
  type Hex,
  type Chain,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import {
  arbitrum,
  mainnet,
  optimism,
  polygon,
  base,
  avalanche,
} from 'viem/chains';
import * as readline from 'readline';

export const chains: Record<string, Chain> = {
  '1': arbitrum,
  '2': mainnet,
  '3': optimism,
  '4': polygon,
  '5': base,
  '6': avalanche,
};

export const chainNames: Record<string, string> = {
  '1': 'Arbitrum',
  '2': 'Ethereum',
  '3': 'Optimism',
  '4': 'Polygon',
  '5': 'Base',
  '6': 'Avalanche',
};

export const defaultChain = arbitrum;

export function createWallet(chain: Chain) {
  return createWalletClient({
    account: privateKeyToAccount(process.env.PRIVATE_KEY! as Hex),
    transport: http(
      chain.id === arbitrum.id
        ? 'https://arb-mainnet.g.alchemy.com/v2/A_qgepWtN3U7MXQsn62Ez'
        : undefined
    ),
    chain,
  }).extend(publicActions);
}

export function createReadline() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

export function question(
  rl: readline.Interface,
  prompt: string
): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => resolve(answer.trim()));
  });
}

export async function selectChain(rl: readline.Interface): Promise<Chain> {
  console.log('\nSelect chain:');
  console.log('1. Arbitrum (default)');
  console.log('2. Ethereum');
  console.log('3. Optimism');
  console.log('4. Polygon');
  console.log('5. Base');
  console.log('6. Avalanche');

  const choice = await question(rl, 'Chain [1]: ');
  const selected = choice || '1';

  if (!chains[selected]) {
    console.log('Invalid choice, using Arbitrum');
    return defaultChain;
  }

  console.log(`Using ${chainNames[selected]}\n`);
  return chains[selected];
}
