import { AaveClient, production } from '@aave/client';

export const client = AaveClient.create({
  debug: true,
  environment: production
});
