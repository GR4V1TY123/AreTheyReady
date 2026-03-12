import express from "express"
import { authRoutes } from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { fileRoutes } from "./routes/file.route.js";
import { batchRoutes } from "./routes/batch.routes.js";
import cors from "cors";
import { candidateRoutes } from "./routes/candidate.routes.js";

const app = express();
const corsOptions = {
    origin: 'http://localhost:5173', 
    credentials: true,

};
app.use(cors(corsOptions));
app.use(cookieParser())

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

dotenv.config();

app.use("/api/auth", authRoutes)
app.use("/api/files", fileRoutes)
app.use("/api/batch", batchRoutes)
app.use("/api/candidate", candidateRoutes)

app.get("/health", (req, res) => {
    res.status(200).json({
        message: "API IS WORKING FINE",
    })
})

app.listen(3000, () => {
    console.log("Server running on port 3000");
})