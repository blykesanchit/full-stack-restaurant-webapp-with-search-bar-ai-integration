import mongoose from "mongoose";

export const connectDB = async () => {
    const connection = await mongoose.connect(process.env.MONGO_DB_URI).then(()=> {
        console.log("MongoDB Connected")
    }).catch((err)=> {
        console.error(err)
    })
    console.log("connectDB() ran")
}