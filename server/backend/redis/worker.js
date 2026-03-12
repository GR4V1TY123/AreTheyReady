import dotenv from "dotenv";
import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { prisma } from "../lib/prisma.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

const connection = new IORedis({ maxRetriesPerRequest: null });
const worker = new Worker('fileQueue', async job => {
  // task

  const { fileName, batch_id } = job.data;
  try {

    const uploadPath = path.join(
      __dirname,
      "../uploads",
      fileName
    );

    // parse resume
    const fileBuffer = await fs.readFile(uploadPath);
    const form = new FormData();
    form.append("file", new Blob([fileBuffer]), fileName);

    const parsed_resume_response = await fetch("http://127.0.0.1:8000/parse-resume", {
      method: "POST",
      body: form
    })
    const parsed_resume = await parsed_resume_response.json();
    console.log(parsed_resume);

    // upload to cloud
    const result = await cloudinary.uploader.upload(
      uploadPath,
      { folder: "resumes" }
    );
    await fs.unlink(uploadPath);

    // generate questions
    

    // store in db
    const newResume = await prisma.resume.create({
      data: {
        name: parsed_resume.application.name,
        skills: parsed_resume.application.skills,
        experience: parsed_resume.application.experience,
        batch_id: batch_id,
        resume_url: result.secure_url,
        status: "Pending"
      }
    })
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