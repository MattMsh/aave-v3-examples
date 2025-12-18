import { supply } from '@aave/client/actions';
import { evmAddress, chainId, bigDecimal } from '@aave/client';
import { client } from './demo/client';
import { arbitrum } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';
import { createWalletClient, http, type Hex } from 'viem';
import { sendWith } from './utils';

const currentChain = arbitrum;

const wallet = createWalletClient({
  account: privateKeyToAccount(process.env.PRIVATE_KEY! as Hex),
  transport: http(),
  chain: currentChain,
});

const result = await supply(client, {
  chainId: chainId(currentChain.id),
  amount: { native: bigDecimal(0.0001) },
  market: evmAddress('0x794a61358D6845594F94dc1DB02A252b5b4814aD'),
  sender: evmAddress('0x25a2e5960096A1b1C7B1e2A7feb976EF38246b95'),
})
  .andThen(sendWith(wallet))
  .andThen(client.waitForTransaction);

if (result.isErr()) {
  console.error(result.error);
} else {
  console.log(result.value);
}
