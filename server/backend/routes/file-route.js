import express from 'express';
import { uploadFile } from '../controllers/files.controller.js';
import { upload } from './../middleware/multer-middleware.js';
const router = express.Router();

router.post("/upload", upload.array("files", 15), uploadFile)
// router.post("/parse", parseResume)

export {router as fileRoutes}