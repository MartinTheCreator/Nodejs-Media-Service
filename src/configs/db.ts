import mongoose from 'mongoose';

const mongoSetup = async () => {
    try {
        const MONGO_URI = process.env.MONGO_URI || '';
        await mongoose.connect(MONGO_URI);
        console.log('Mongodb connection running...');
    } catch (e) {
        console.error(e);
    }
};

mongoSetup();
