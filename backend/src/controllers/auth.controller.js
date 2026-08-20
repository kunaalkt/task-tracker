import userModel from "../models/user.model.js";
import refreshTokenModel from "../models/refreshToken.model.js";
import bcrypt from "bcrypt";
import config from "../config/config.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

export async function register(req, res) {
  const { username, name, email, password } = req.body;
  const isAlreadyRegistered = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (isAlreadyRegistered) {
    return res.status(409).json({
      message: "Username or email already exists",
    });
  }

  const passwordHash = await bcrypt.hash(password, 15);
  const user = await userModel.create({
    username,
    name,
    email,
    password: passwordHash,
  });

  const accessToken = generateAccessToken(user._id);
  const { refreshToken, expiresAt } = generateRefreshToken(user._id);

  await refreshTokenModel.create({
    token: hashRefreshToken(refreshToken),
    user: user._id,
    expiresAt,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: expiresAt.getTime() - Date.now(),
  });

  return res.status(201).json({
    message: "User registered successfully",
    user: {
      username: user.username,
      email: user.email,
      name: user.name,
    },
    accessToken,
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email }).select("+password");

  if (!user) {
    return res.status(401).json({
      message: "Invalid email or password",
    });
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    return res.status(401).json({
      message: "Invalid email or password",
    });
  }

  const accessToken = generateAccessToken(user._id);
  const { refreshToken, expiresAt } = generateRefreshToken(user._id);

  await refreshTokenModel.create({
    token: hashRefreshToken(refreshToken),
    user: user._id,
    expiresAt,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: expiresAt.getTime() - Date.now(),
  });

  return res.status(200).json({
    message: "User logged in successfully",
    user: {
      username: user.username,
      email: user.email,
      name: user.name,
    },
    accessToken,
  });
}

export async function refresh(req, res) {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      message: "Unauthorized access. Refresh token was not found",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(refreshToken, config.REFRESH_TOKEN_SECRET);
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired refresh token",
    });
  }

  const userId = decoded.id;

  const storedToken = await refreshTokenModel.findOne({
    token: hashRefreshToken(refreshToken),
    user: userId,
  });

  if (!storedToken) {
    return res.status(401).json({
      message: "Refresh token not found",
    });
  }

  if (storedToken.isRevoked) {
    return res.status(401).json({
      message: "Refresh token has been revoked",
    });
  }

  if (storedToken.expiresAt <= new Date()) {
    return res.status(401).json({
      message: "Refresh token has expired",
    });
  }

  const user = await userModel.findById(userId).select("username email name");

  if (!user) {
    return res.status(401).json({
      message: "User not found",
    });
  }

  storedToken.isRevoked = true;
  await storedToken.save();

  const accessToken = generateAccessToken(userId);

  const { refreshToken: newRefreshToken, expiresAt } =
    generateRefreshToken(userId);

  await refreshTokenModel.create({
    token: hashRefreshToken(newRefreshToken),
    user: userId,
    expiresAt,
  });

  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: expiresAt.getTime() - Date.now(),
  });

  return res.status(200).json({
    message: "Access Token generated and Refresh Token rotated",
    user: {
      username: user.username,
      email: user.email,
      name: user.name,
    },
    accessToken,
  });
}

export async function logout(req, res) {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(200).json({
      message: "User logged out successfully",
    });
  }

  const tokenHash = hashRefreshToken(refreshToken);

  await refreshTokenModel.findOneAndUpdate(
    { token: tokenHash },
    { isRevoked: true },
  );

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
  });

  return res.status(200).json({
    message: "User logged out successfully",
  });
}

// HELPER METHODS
const generateAccessToken = (userId) =>
  jwt.sign({ id: userId }, config.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });

const generateRefreshToken = (userId) => {
  const refreshToken = jwt.sign({ id: userId }, config.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });

  const { exp } = jwt.decode(refreshToken);

  return {
    refreshToken,
    expiresAt: new Date(exp * 1000),
  };
};

const hashRefreshToken = (refreshToken) =>
  crypto.createHash("sha256").update(refreshToken).digest("base64");
