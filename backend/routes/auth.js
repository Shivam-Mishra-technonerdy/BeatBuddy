import express from "express";
import { z } from "zod";
import argon2 from "argon2";
import prisma from "../db.js";

const router = express.Router();

// -------------------- VALIDATION SCHEMAS --------------------

const registerSchema = z.object({
    username: z.string().trim().min(1).max(50),
    email: z.string()
        .trim()
        .email()
        .max(100)
        .transform(value => value.toLowerCase()),
    password: z.string().min(8).max(128)
});

const loginSchema = z.object({
    email: z.string()
        .trim()
        .email()
        .max(100)
        .transform(value => value.toLowerCase()),
    password: z.string().min(1)
});

// -------------------- HELPER: CREATE SESSION --------------------

function createUserSession(req, res, user, statusCode, message) {
    req.session.regenerate((err) => {
        if (err) {
            console.error("Session regeneration error:", err);
            return res.status(500).json({
                success: false,
                message: "Could not create session"
            });
        }

        req.session.userId = user.id;

        req.session.save((err) => {
            if (err) {
                console.error("Session save error:", err);
                return res.status(500).json({
                    success: false,
                    message: "Could not save session"
                });
            }

            return res.status(statusCode).json({
                success: true,
                message,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email
                }
            });
        });
    });
}

// -------------------- REGISTER --------------------

router.post("/register", async (req, res) => {
    try {
        // Step 1: Validate incoming data
        const result = registerSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration data",
                errors: result.error.issues.map(issue => ({
                    field: issue.path[0],
                    message: issue.message
                }))
            });
        }

        // Step 2: Extract validated data
        const { username, email, password } = result.data;

        // Step 3: Check whether email already exists
        const existingUser = await prisma.users.findUnique({
            where: { email }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        // Step 4: Hash password
        const passwordHash = await argon2.hash(password, {
            type: argon2.argon2id
        });

        // Step 5: Create user in PostgreSQL
        const newUser = await prisma.users.create({
            data: {
                username,
                email,
                password_hash: passwordHash
            },
            select: {
                id: true,
                username: true,
                email: true,
                created_at: true
            }
        });

        // Step 6: Automatically log in the newly registered user
        createUserSession(
            req,
            res,
            newUser,
            201,
            "Account created successfully"
        );

    } catch (error) {
        // Handle duplicate email constraint
        if (error?.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});

// -------------------- LOGIN --------------------

router.post("/login", async (req, res) => {
    try {
        // Step 1: Validate incoming data
        const result = loginSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid login data"
            });
        }

        const { email, password } = result.data;

        // Step 2: Find user
        const user = await prisma.users.findUnique({
            where: { email }
        });

        // Step 3: Check user existence
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Step 4: Verify password
        const isPasswordCorrect = await argon2.verify(
            user.password_hash,
            password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Step 5: Create a fresh authenticated session
        createUserSession(
            req,
            res,
            user,
            200,
            "Login successful"
        );

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});

// -------------------- LOGOUT --------------------


router.post("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout error:", err);

            return res.status(500).json({
                success: false,
                message: "Could not log out"
            });
        }

        res.clearCookie("beatbuddy.sid", {
            path: "/",
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax"
        });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });
    });
});


router.get("/me", async (req, res) => {
    try {
        // Step 1: Check whether a session exists
        if (!req.session.userId) {
            return res.status(401).json({
                success: false,
                message: "Not authenticated"
            });
        }

        // Step 2: Retrieve the user from PostgreSQL
        const user = await prisma.users.findUnique({
            where: {
                id: req.session.userId
            },
            select: {
                id: true,
                username: true,
                email: true,
                created_at: true
            }
        });

        // Step 3: Handle a deleted user account
        if (!user) {
            return req.session.destroy((err) => {
                if (err) {
                    console.error("Session cleanup error:", err);
                }

                res.clearCookie("beatbuddy.sid", {
                    path: "/",
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax"
                });

                return res.status(401).json({
                    success: false,
                    message: "User no longer exists"
                });
            });
        }

        // Step 4: Return authenticated user
        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error("Authentication check error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


export default router;
