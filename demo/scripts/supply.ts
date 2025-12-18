import { supply } from '@aave/client/actions';
import { evmAddress, chainId, bigDecimal } from '@aave/client';
import { client } from '../client';
import { sendWith } from '../utils';
import { createWallet, createReadline, question, selectChain } from '../shared';

async function main() {
  const rl = createReadline();

  console.log('=== Aave Supply ===');

  const selectedChain = await selectChain(rl);
  const wallet = createWallet(selectedChain);

  console.log(`Wallet: ${wallet.account.address}\n`);

  const marketAddress = await question(rl, 'Enter market address: ');
  const amount = await question(rl, 'Enter amount (native ETH): ');
  rl.close();

  console.log(`\nSupplying ${amount} to market ${marketAddress}...`);

  const result = await supply(client, {
    chainId: chainId(selectedChain.id),
    amount: { native: bigDecimal(parseFloat(amount)) },
    market: evmAddress(marketAddress),
    sender: evmAddress(wallet.account.address),
  })
    .andThen(sendWith(wallet))
    .andThen(client.waitForTransaction);

  if (result.isErr()) {
    console.error('Error:', result.error);
    process.exit(1);
  }

  console.log('Success:', result.value);
}

main();
