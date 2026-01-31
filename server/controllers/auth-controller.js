import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma.js";
import jwt from "jsonwebtoken";

export const signIn = async (req, res) => {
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


    const hashedPassword = bcrypt.hashSync(password, 10)

    try {
        const newUser = await prisma.user.create({
            data: {
                username: normalizedUsername,
                email: normalizedEmail,
                hashedPassword
            }
        })
        const token = jwt.sign({data: newUser.id}, 'MYSPECIALSECRET', { expiresIn: '1h' });

        return res.status(201).json({
            message: "User Created",
            username: newUser.username,
            email: newUser.email,
            createdAt: newUser.createdAt,
            token
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}