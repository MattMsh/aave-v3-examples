import { repay } from '@aave/client/actions';
import { evmAddress, chainId, bigDecimal } from '@aave/client';
import { client } from '../client';
import { sendWith } from '../utils';
import { createWallet, createReadline, question, selectChain } from '../shared';

async function main() {
  const rl = createReadline();

  console.log('=== Aave Repay ===');

  const selectedChain = await selectChain(rl);
  const wallet = createWallet(selectedChain);

  console.log(`Wallet: ${wallet.account.address}\n`);

  const marketAddress = await question(rl, 'Enter market address: ');
  const amount = await question(rl, 'Enter amount to repay: ');
  rl.close();

  console.log(`\nRepaying ${amount} to market ${marketAddress}...`);

  const result = await repay(client, {
    chainId: chainId(selectedChain.id),
    market: evmAddress(marketAddress),
    amount: {
      native: bigDecimal(parseFloat(amount)),
    },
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
