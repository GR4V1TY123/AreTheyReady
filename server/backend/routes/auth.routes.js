import express from 'express';
import { login, logout, me, signUp } from '../controllers/auth.controller.js';
import { verifyJwt } from '../middleware/auth-middleware.js';
const router = express.Router();

router.post("/signup", signUp)
router.post("/login", login)
router.get("/me", verifyJwt, me)
router.post("/logout", verifyJwt, logout)

export {router as authRoutes}