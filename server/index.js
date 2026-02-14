import express from "express"
import { authRoutes } from "./routes/auth-routes.js";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { fileRoutes } from "./routes/file-route.js";

const app = express();
app.use(cookieParser())

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

dotenv.config();

app.use("/api/auth", authRoutes)
app.use("/api/files", fileRoutes)

app.listen(3000, () => {
    console.log("Server running on port 3000");
})