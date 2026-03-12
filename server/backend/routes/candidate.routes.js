import express from 'express';
import { verifyJwt } from '../middleware/auth-middleware.js';
import { deleteCandidate, getCandidate, updateCandidate } from '../controllers/candidate.controller.js';
const router = express.Router();

router.get("/:batch_id/:candidate_id", verifyJwt, getCandidate)
router.patch("/:batch_id/:candidate_id", verifyJwt, updateCandidate)
router.delete("/:batch_id/:candidate_id", verifyJwt, deleteCandidate)

export {router as candidateRoutes}