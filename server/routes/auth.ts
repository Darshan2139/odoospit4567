import { RequestHandler } from "express";
import { AuthResponse } from "@shared/types";

let users: Map<string, { loginId: string; email: string; password: string; role: string }> = new Map();
let otpStore: Map<string, { code: string; expiresAt: number }> = new Map();

const generateJWT = (loginId: string): string => {
  return Buffer.from(JSON.stringify({ loginId, iat: Date.now() })).toString(
    "base64"
  );
};

const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const handleSignup: RequestHandler = async (req, res) => {
  try {
    const { loginId, email, password, role } = req.body;

    if (!loginId || !email || !password || !role) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    if (loginId.length < 6 || loginId.length > 12) {
      res.status(400).json({ message: "Login ID must be 6-12 characters" });
      return;
    }

    const existingUser = Array.from(users.values()).find(
      (u) => u.loginId === loginId || u.email === email
    );

    if (existingUser) {
      res.status(400).json({ message: "Login ID or email already exists" });
      return;
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,}$/;
    if (!passwordRegex.test(password)) {
      res.status(400).json({
        message:
          "Password must be at least 8 characters with uppercase, lowercase, and special character",
      });
      return;
    }

    users.set(loginId, { loginId, email, password, role });

    const token = generateJWT(loginId);
    const response: AuthResponse = {
      token,
      user: { loginId, email, _id: loginId, role },
    };

    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({ message: "Signup failed" });
  }
};

export const handleLogin: RequestHandler = async (req, res) => {
  try {
    const { loginId, password } = req.body;

    if (!loginId || !password) {
      res.status(400).json({ message: "Missing login credentials" });
      return;
    }

    const user = users.get(loginId);

    if (!user || user.password !== password) {
      res.status(401).json({ message: "Invalid Login ID or Password" });
      return;
    }

    const token = generateJWT(loginId);
    const response: AuthResponse = {
      token,
      user: { loginId: user.loginId, email: user.email, _id: loginId, role: user.role },
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: "Login failed" });
  }
};

export const handleForgotPassword: RequestHandler = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({ message: "Email is required" });
      return;
    }

    const user = Array.from(users.values()).find((u) => u.email === email);

    if (!user) {
      res.status(404).json({ message: "Email not found" });
      return;
    }

    const otp = generateOTP();
    otpStore.set(email, {
      code: otp,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    console.log(`OTP for ${email}: ${otp}`);

    res.json({ message: "OTP sent to email" });
  } catch (error) {
    res.status(500).json({ message: "Failed to process forgot password" });
  }
};

export const handleVerifyOTP: RequestHandler = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400).json({ message: "Email and OTP are required" });
      return;
    }

    const storedOTP = otpStore.get(email);

    if (!storedOTP || storedOTP.expiresAt < Date.now()) {
      res.status(400).json({ message: "OTP expired or invalid" });
      return;
    }

    if (storedOTP.code !== otp) {
      res.status(400).json({ message: "Invalid OTP" });
      return;
    }

    res.json({ message: "OTP verified" });
  } catch (error) {
    res.status(500).json({ message: "OTP verification failed" });
  }
};

export const handleResetPassword: RequestHandler = async (req, res) => {
  try {
    const { email, otp, password } = req.body;

    if (!email || !otp || !password) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const storedOTP = otpStore.get(email);

    if (!storedOTP || storedOTP.code !== otp) {
      res.status(400).json({ message: "Invalid OTP" });
      return;
    }

    const user = Array.from(users.values()).find((u) => u.email === email);

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    users.set(user.loginId, { ...user, password });
    otpStore.delete(email);

    const token = generateJWT(user.loginId);
    const response: AuthResponse = {
      token,
      user: { loginId: user.loginId, email: user.email, _id: user.loginId, role: user.role },
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: "Password reset failed" });
  }
};
