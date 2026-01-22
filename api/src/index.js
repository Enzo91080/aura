import { buildApp } from './app.js';
import { connectDb } from './db.js';
import { assertEnv, env } from './config/env.js';
import { logger } from './utils/logger.js';

async function main() {
  assertEnv();
  await connectDb();

  const app = buildApp();
  app.listen(env.PORT, () => {
    logger.info(`API listening on http://localhost:${env.PORT}`);
    logger.info(`Swagger: http://localhost:${env.PORT}/docs`);
  });
}

main().catch((err) => {
  logger.error({ err }, 'Failed to start');
  process.exit(1);
});
