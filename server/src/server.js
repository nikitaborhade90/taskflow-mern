import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';

const { MONGODB_URI, CLIENT_ORIGIN, PORT = '5000' } = process.env;
if (!MONGODB_URI) {
  console.error('Set MONGODB_URI in server/.env before starting the API.');
  process.exit(1);
}
try {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  const server = createApp({ origin: CLIENT_ORIGIN }).listen(Number(PORT), '127.0.0.1', () => {
    console.log('TaskFlow API listening on http://127.0.0.1:' + PORT);
  });
  const shutdown = () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error('Could not start API:', error.message);
  process.exit(1);
}
