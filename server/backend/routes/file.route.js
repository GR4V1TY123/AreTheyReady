import express from 'express';
import { uploadFile } from '../controllers/files.controller.js';
import { upload } from '../middleware/multer-middleware.js';
import { verifyJwt } from '../middleware/auth-middleware.js';
const router = express.Router();

// router.get("/resume", verifyJwt, getResumes)
router.post("/resume", upload.array("files", 15), uploadFile)
// router.post("/parse", parseResume)

export {router as fileRoutes}