import {
  ResultAsync,
  type TransactionExecutionResult,
  SigningError,
  TransactionError,
  txHash,
  errAsync,
  okAsync,
  type ExecutionPlanHandler,
  type ExecutionPlan,
  ValidationError,
  type InsufficientBalanceError,
} from '@aave/client';
import { transactionError } from '@aave/client/viem';
import type { TransactionRequest } from '@aave/graphql';
import { type Hash, type WalletClient } from 'viem';
import {
  estimateFeesPerGas,
  estimateGas,
  getTransactionCount,
  waitForTransactionReceipt,
} from 'viem/actions';

async function sendTransaction(
  walletClient: WalletClient,
  request: TransactionRequest
): Promise<Hash> {
  if (!walletClient.account || !walletClient.account.signTransaction) {
    throw new Error('Account is undefined');
  }
  if (!walletClient.chain) {
    throw new Error('Chain is undefined');
  }

  const baseTx = {
    account: walletClient.account,
    data: request.data as `0x${string}`,
    to: request.to as `0x${string}`,
    value: BigInt(request.value),
  };

  const [fees, gas, nonce] = await Promise.all([
    estimateFeesPerGas(walletClient),
    estimateGas(walletClient, baseTx),
    getTransactionCount(walletClient, { address: walletClient.account.address }),
  ]);

  const txRequest = {
    ...baseTx,
    type: 'eip1559' as const,
    chainId: walletClient.chain.id,
    gas,
    nonce,
    maxFeePerGas: fees.maxFeePerGas,
    maxPriorityFeePerGas: fees.maxPriorityFeePerGas,
  };

  const signature = await walletClient.account.signTransaction(txRequest);

  return walletClient.sendRawTransaction({
    serializedTransaction: signature,
  });
}

/**
 * @internal
 */
export function sendTransactionAndWait(
  walletClient: WalletClient,
  request: TransactionRequest
): ResultAsync<TransactionExecutionResult, SigningError | TransactionError> {
  // TODO: verify it's on the correct chain, ask to switch if possible
  // TODO: verify if wallet account is correct, switch if possible

  return ResultAsync.fromPromise(
    sendTransaction(walletClient, request),
    (err) => SigningError.from(err)
  )
    .map(async (hash) =>
      waitForTransactionReceipt(walletClient, {
        hash,
        pollingInterval: 100,
        retryCount: 20,
        retryDelay: 50,
      })
    )
    .andThen((receipt) => {
      const hash = txHash(receipt.transactionHash);

      if (receipt.status === 'reverted') {
        return errAsync(transactionError(walletClient.chain, hash, request));
      }
      return okAsync({
        txHash: hash,
        operation: request.operation,
      });
    });
}

/**
 * Sends transactions using the provided wallet client.
 *
 * Handles {@link TransactionRequest} by signing and sending, {@link ApprovalRequired} by sending both approval and original transactions, and returns validation errors for {@link InsufficientBalanceError}.
 */
export function sendWith(walletClient: WalletClient): ExecutionPlanHandler {
  return (
    result: ExecutionPlan
  ): ResultAsync<
    TransactionExecutionResult,
    SigningError | TransactionError | ValidationError<InsufficientBalanceError>
  > => {
    switch (result.__typename) {
      case 'TransactionRequest':
        return sendTransactionAndWait(walletClient, result);

      case 'ApprovalRequired':
        return sendTransactionAndWait(walletClient, result.approval).andThen(
          () => sendTransactionAndWait(walletClient, result.originalTransaction)
        );

      case 'InsufficientBalanceError':
        return errAsync(ValidationError.fromGqlNode(result));
    }
  };
}
