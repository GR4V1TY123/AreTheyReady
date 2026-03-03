import express from 'express';
import { verifyJwt } from '../middleware/auth-middleware.js';
import { addBatch, deleteBatch, fetchBatches, getBatch } from '../controllers/batch.controller.js';
import { uploadFile } from '../controllers/files.controller.js';
import { upload } from '../middleware/multer-middleware.js';
const router = express.Router();

router.get("/batch", verifyJwt, fetchBatches)
router.get("/batch/:batch_id", verifyJwt, getBatch)
router.post("/batch/:batch_id", verifyJwt, upload.array("files", 15), uploadFile)
router.post("/batch", verifyJwt, addBatch)
router.delete("/batch", verifyJwt, deleteBatch)

export {router as batchRoutes}