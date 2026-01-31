import express from 'express';
import { verifyJwt } from './../middleware/auth-middleware.js';
const router = express.Router();

router.post("/upload", addResumes)
router.post("/parse", parseResume)
// router.post("/logout", verifyJwt, logout)

export {router as authRoutes}