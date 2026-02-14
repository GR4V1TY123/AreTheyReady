import dotenv from "dotenv";
dotenv.config();
import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";


cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

const connection = new IORedis({ maxRetriesPerRequest: null });
const worker = new Worker('fileQueue', async job => {
  // task

  const { fileName } = job.data;
  try {
    const result = await cloudinary.uploader.upload(
      `./uploads/${fileName}`,
      { folder: "resumes" }
    );
    await fs.unlink(`./uploads/${fileName}`);
  } catch (error) {
    console.log("Error adding file: ", fileName, error);
    throw error;
  }
}, { connection });

worker.on('completed', job => {
  console.log(`${job.data.fileName} has been uploaded!`);
});

worker.on('failed', (job, err) => {
  console.log(`${job.data.fileName} has failed with ${err.message}`);
});