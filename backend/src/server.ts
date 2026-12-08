import './config/env'; // validate env first
import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

const PORT = Number(env.PORT) || 4000;

async function start() {
  try {
    await prisma.$connect();
    console.log('✅  Database connected');

    app.listen(PORT, () => {
      console.log(`🚀  API server running at http://localhost:${PORT}`);
      console.log(`📚  Swagger UI at http://localhost:${PORT}/api-docs`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
