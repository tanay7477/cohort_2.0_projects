import dotenv from 'dotenv'
dotenv.config();

if (!process.env.MONGO_URI) {
    throw new Error("mongo is not defined ")
}

export const config = {
    MONGO_URI: process.env.MONGO_URI
}