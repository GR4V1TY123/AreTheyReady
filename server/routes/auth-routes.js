import express from 'express';
import { login, logout, signUp } from '../controllers/auth-controller.js';
import { verifyJwt } from './../middleware/auth-middleware.js';
const router = express.Router();

router.post("/signup", signUp)
router.post("/login", login)
router.post("/logout", verifyJwt, logout)

export {router as authRoutes}