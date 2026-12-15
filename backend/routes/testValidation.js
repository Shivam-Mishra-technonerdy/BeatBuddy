import express from "express";
import { z } from "zod";

const router = express.Router();

const userSchema = z.object({
    username: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(8)
});

router.post("/validate-user", (req, res) => {
    const result = userSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            errors: result.error.issues
        });
    }

    return res.status(200).json({
        success: true,
        message: "Input is valid",
        data: result.data
    });
});

export default router;