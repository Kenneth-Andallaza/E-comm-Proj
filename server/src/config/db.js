import mongoose from 'mongoose';

let memoryMongo;

export async function connectDB() {
  let mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecomm-proj';

  if (process.env.USE_MEMORY_MONGO === 'true') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryMongo = await MongoMemoryServer.create({
      binary: {
        version: process.env.MONGOMS_VERSION || '7.0.14'
      },
      instance: {
        port: Number(process.env.MEMORY_MONGO_PORT || 27017),
        dbName: 'ecomm-proj'
      }
    });
    mongoUri = memoryMongo.getUri();
    console.log(`Memory MongoDB started: ${mongoUri}`);
  }

  await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

export async function stopMemoryMongo() {
  if (memoryMongo) await memoryMongo.stop();
}
