import { supply } from '@aave/client/actions';
import { evmAddress, chainId, bigDecimal } from '@aave/client';
import { createPublicClient, webSocket, formatEther, type Transaction } from 'viem';
import { arbitrum } from 'viem/chains';
import { client } from '../client';
import { sendWith } from '../utils';
import { createWallet } from '../shared';

const publicClient = createPublicClient({
  chain: arbitrum,
  transport: webSocket('wss://arb-mainnet.g.alchemy.com/v2/A_qgepWtN3U7MXQsn62Ez'),
});

const AAVE_MARKET = '0x794a61358D6845594F94dc1DB02A252b5b4814aD';

async function handleIncomingTransfer(
  wallet: ReturnType<typeof createWallet>,
  tx: Transaction
) {
  const amountEth = formatEther(tx.value);
  console.log(`\nIncoming transfer detected!`);
  console.log(`  From: ${tx.from}`);
  console.log(`  Amount: ${amountEth} ETH`);
  console.log(`  Tx: ${tx.hash}`);

  console.log(`\nSupplying ${amountEth} ETH to Aave...`);

  const result = await supply(client, {
    chainId: chainId(arbitrum.id),
    amount: { native: bigDecimal(parseFloat(amountEth)) },
    market: evmAddress(AAVE_MARKET),
    sender: evmAddress(wallet.account.address),
  })
    .andThen(sendWith(wallet))
    .andThen(client.waitForTransaction);

  if (result.isErr()) {
    console.error('Supply failed:', result.error);
    return;
  }

  console.log('Supply success:', result.value);
  console.timeStamp('Supply success')
}

async function main() {
  const wallet = createWallet(arbitrum);
  const walletAddress = wallet.account.address.toLowerCase();

  console.log('=== Aave Auto-Supply Watcher ===');
  console.log(`Watching: ${wallet.account.address}`);
  console.log(`Chain: Arbitrum`);
  console.log(`Market: ${AAVE_MARKET}`);
  console.log('\nListening for incoming ETH transfers...\n');

  const unwatch = publicClient.watchBlocks({
    poll: false,
    onBlock: async (block) => {
      try {
        console.timeStamp('Block Detected')
        const fullBlock = await publicClient.getBlock({
          blockHash: block.hash,
          includeTransactions: true,
        });

        for (const tx of fullBlock.transactions) {
          if (
            typeof tx !== 'string' &&
            tx.to?.toLowerCase() === walletAddress &&
            tx.value > 0n
          ) {
            await handleIncomingTransfer(wallet, tx);
          }
        }
      } catch (err) {
        console.error('Block processing error:', err);
      }
    },
    onError: (error) => {
      console.error('Watcher error:', error);
    },
  });

  const shutdown = () => {
    console.log('\nShutting down watcher...');
    unwatch();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main();
