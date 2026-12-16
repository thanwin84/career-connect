import http from 'http';
import { app } from './app';
import { connectToPostgres } from './db/prisma';
import { deleteAccountWorker } from './tasks/account-deletion/deleteAccountWorker';
import { startSocket } from './socket';
import { logger } from './utils/logger';
import { populateRoles } from './scripts/seedRoles';

// Start background workers (disabled automatically when REDIS_HOST is empty)
// eslint-disable-next-line @typescript-eslint/no-unused-expressions
deleteAccountWorker;

const server = http.createServer(app);
const port = process.env.PORT || 5100;

export const { io, onlineUsers } = startSocket(server);

connectToPostgres()
  .then(() => {
    server.listen(port, () => {
      logger.info(`Server is running on port ${port}`);
      populateRoles();
    });
  })
  .catch((error) => logger.error('postgresql connection failed error ', error));
