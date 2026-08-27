const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

function createAndSendToken(user, res, statusCode, message) {
    const token = jwt.sign(
        {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.status(statusCode).json({
        message,
        token,
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
        },
    });
}

async function registerUser(req, res) {
    try {
        const { username, email, password, role = "user" } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: "Username, email, and password are required" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const validRoles = ["user", "artist"];
        const assignedRole = validRoles.includes(role) ? role : "user";

        const isUserAlreadyExists = await userModel.findOne({
            $or: [{ username: username.trim() }, { email: email.trim().toLowerCase() }],
        });

        if (isUserAlreadyExists) {
            return res.status(409).json({ message: "Username or email is already registered" });
        }

        const hash = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            username: username.trim(),
            email: email.trim().toLowerCase(),
            password: hash,
            role: assignedRole,
        });

        return createAndSendToken(user, res, 201, "User registered successfully");
    } catch (err) {
        console.error("Register error:", err);
        return res.status(500).json({ message: "Failed to register user: " + err.message });
    }
}

async function loginUser(req, res) {
    try {
        const { identifier, username, email, password } = req.body;

        const loginQuery = identifier || username || email;
        if (!loginQuery || !password) {
            return res.status(400).json({ message: "Please provide your username/email and password" });
        }

        const user = await userModel.findOne({
            $or: [
                { username: loginQuery.trim() },
                { email: loginQuery.trim().toLowerCase() },
            ],
        });

        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        return createAndSendToken(user, res, 200, "Logged in successfully");
    } catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({ message: "Failed to log in: " + err.message });
    }
}

async function logoutUser(req, res) {
    res.clearCookie("token");
    return res.status(200).json({ message: "User logged out successfully" });
}

async function getMe(req, res) {
    try {
        const user = await userModel.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
            },
        });
    } catch (err) {
        console.error("GetMe error:", err);
        return res.status(500).json({ message: "Failed to get user profile" });
    }
}

module.exports = { registerUser, loginUser, logoutUser, getMe };