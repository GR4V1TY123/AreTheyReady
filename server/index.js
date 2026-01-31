import express from "express"
import { authRoutes } from "./routes/auth-routes.js";
import cookieParser from "cookie-parser";
import cloudinary from "cloudinary";
import dotenv from "dotenv";

const app = express();
app.use(cookieParser())

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

dotenv.config();

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_APIKEY,
  api_secret: process.env.CLOUDINARY_SECRET,
});


app.use("/api/auth", authRoutes)

app.listen(3000, () => {
    console.log("Server running on port 3000");
})