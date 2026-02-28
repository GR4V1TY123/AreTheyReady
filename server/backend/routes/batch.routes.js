import express from 'express';
import { verifyJwt } from '../middleware/auth-middleware.js';
import { addBatch, deleteBatch, fetchBatches } from '../controllers/batch.controller.js';
const router = express.Router();

router.get("/batch", verifyJwt, fetchBatches)
router.post("/batch", verifyJwt, addBatch)
router.delete("/batch", verifyJwt, deleteBatch)

export {router as batchRoutes}