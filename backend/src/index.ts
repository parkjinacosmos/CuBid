import app from './app.js';
import { env } from './config/env.js';
import { db } from './database/connection.js';
import { initializeDatabase } from './database/init.js';
import { seedDatabase } from './database/seed.js';

initializeDatabase();
seedDatabase();

const server = app.listen(env.PORT, () => {
  console.log(
    `CuBid API 서버 실행: http://localhost:${env.PORT}`,
  );
});

function shutdown(): void {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);