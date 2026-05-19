import { app } from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './db/mongoose.js';

async function start() {
  await connectDatabase();
  app.listen(env.port, () => {
    console.log(`GymPro Manager API running on http://localhost:${env.port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start API. Check that MongoDB is running and MONGO_URI is correct.', error);
  process.exit(1);
});
