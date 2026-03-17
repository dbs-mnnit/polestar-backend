import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    console.error('MONGO_URI not found in .env');
    process.exit(1);
}

console.log('Connecting to:', MONGO_URI);

const connect = async () => {
    try {
        await mongoose.connect(MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log('✅ Connected successfully!');
        process.exit(0);
    } catch (err: any) {
        console.error('❌ Connection failed:', err.message);
        process.exit(1);
    }
};

connect();
