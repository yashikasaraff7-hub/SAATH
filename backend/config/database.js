import mongoose from 'mongoose';

const connectDatabase = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/saath';

  mongoose.set('strictQuery', true);

  // Ensure Atlas SRV URIs without a "/dbname" path still use the "saath" database instead of "test"
  let hasDbNameInUri = false;
  try {
    const normalized = uri.replace(/^mongodb\+srv:\/\//, 'https://').replace(/^mongodb:\/\//, 'http://');
    const parsed = new URL(normalized);
    hasDbNameInUri = Boolean(parsed.pathname && parsed.pathname !== '/');
  } catch {
    hasDbNameInUri = false;
  }

  const options = {
    serverSelectionTimeoutMS: 10000,
    ...(!hasDbNameInUri ? { dbName: process.env.MONGODB_DB_NAME || 'saath' } : {}),
  };

  const conn = await mongoose.connect(uri, options);

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export default connectDatabase;
