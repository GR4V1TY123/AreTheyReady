import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma.js";
import jwt from "jsonwebtoken";

export const signUp = async (req, res) => {
    const { username, email, password } = req.body;
    const usernameRegex = /^[a-z][a-z0-9._]{2,19}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex =
        /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,64}$/;

    if (
        typeof username !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({ message: "Invalid input types" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();

    if (!usernameRegex.test(normalizedUsername)) {
        return res.status(400).json({ message: "Invalid username format" });
    }

    if (!emailRegex.test(normalizedEmail)) {
        return res.status(400).json({ message: "Invalid email format" });
    }

    if (!passwordRegex.test(password)) {
        return res.status(400).json({ message: "Password too weak" });
    }


    const hashedPassword = await bcrypt.hash(password, 10)

    try {
        const newUser = await prisma.user.create({
            data: {
                username: normalizedUsername,
                email: normalizedEmail,
                hashedPassword
            }
        })
        const token = jwt.sign({ user_id: newUser.user_id }, 'MYSPECIALSECRET', { expiresIn: '1h' });
        
        res.cookie("token", token, {
            httpOnly: true, // Prevents client-side JavaScript from accessing the cookie (XSS protection)
            // secure: true,   // Ensures the cookie is sent only over HTTPS
            // sameSite: 'Strict', // Mitigates Cross-Site Request Forgery (CSRF) attacks
            maxAge: 1000 * 60 * 15 // Cookie expiration (15 minutes in milliseconds)
        });
        return res.status(201).json({
            message: "User Created",
            username: newUser.username,
            email: newUser.email,
            createdAt: newUser.createdAt,
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await prisma.user.findUnique({
            where: {
                email: email
            }
        })
        if (!user) {
            return res.status(401).json({
                message: "User not found. Please check your email and password"
            })
        }
        const match = bcrypt.compareSync(password, user.hashedPassword)
        if (!match) {
            return res.status(401).json({
                message: "User not found. Please check your email and password"
            })
        }
        const token = jwt.sign({ user_id: user.user_id }, 'MYSPECIALSECRET', { expiresIn: '1h' });

        res.cookie("token", token, {
            httpOnly: true, // Prevents client-side JavaScript from accessing the cookie (XSS protection)
            // sameSite: 'Strict', // Mitigates Cross-Site Request Forgery (CSRF) attacks
            maxAge: 1000 * 60 * 15 // Cookie expiration (15 minutes in milliseconds)
        });
        return res.status(201).json({
            message: "User Logged in",
            username: user.username,
            email: user.email,
            createdAt: user.createdAt,
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

export const logout = async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: "Strict"
    });

    return res.status(200).json({
        message: "Logged out"
    });
}

export const me = async (req, res) => {
    const { user_id } = req.user;

    try {
        const user = await prisma.user.findUnique({
            where: { user_id },
            select: {
                username: true,
                email: true,
                createdAt: true,
            },
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            message: "Session is valid",
            ...user,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}