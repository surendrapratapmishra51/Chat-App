import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "ChatAppDB",      // database name specify karo yahan
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    mongoose.connection.on('connected', () => console.log('Database Connected'));
  } catch (error) {
    console.log(error);
  }
}
