import express from 'express';
import { verifyJwt } from '../middleware/auth-middleware.js';
import { deleteCandidate, generateQuestionnaire, getCandidate, topicSuggestion, updateCandidate } from '../controllers/candidate.controller.js';
const router = express.Router();

router.get("/:batch_id/:candidate_id", verifyJwt, getCandidate)
router.post("/generate-questionnaire", verifyJwt, generateQuestionnaire)
router.patch("/:batch_id/:candidate_id", verifyJwt, updateCandidate)
router.delete("/:batch_id/:candidate_id", verifyJwt, deleteCandidate)
router.post("/:batch_id/:candidate_id/topic-suggestion", verifyJwt, topicSuggestion)

export {router as candidateRoutes}