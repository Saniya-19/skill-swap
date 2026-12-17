import asyncHandler from "../utils/asyncHandler.js";
import config from "../config/env.js";
import * as authService from "../services/auth.service.js";

const refreshCookieBase = {
  httpOnly: true,
  sameSite: "lax",
  secure: config.nodeEnv === "production",
  path: "/api/auth",
};

const setRefreshCookie = (res, token) => {
  res.cookie("refreshToken", token, {
    ...refreshCookieBase,
    maxAge: config.jwtRefreshMaxAgeMs,
  });
};

const clearRefreshCookie = (res) => {
  res.clearCookie("refreshToken", refreshCookieBase);
};

export const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.register(req.body);
  setRefreshCookie(res, refreshToken);
  res.status(201).json({ success: true, user, accessToken });
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body);
  setRefreshCookie(res, refreshToken);
  res.status(200).json({ success: true, user, accessToken });
});

export const refresh = asyncHandler(async (req, res) => {
  try {
    const tokens = await authService.refresh(req.cookies?.refreshToken);
    setRefreshCookie(res, tokens.refreshToken);
    res.status(200).json({ success: true, accessToken: tokens.accessToken });
  } catch (error) {
    clearRefreshCookie(res);
    throw error;
  }
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.cookies?.refreshToken);
  clearRefreshCookie(res);
  res.status(200).json({ success: true, message: "Logged out" });
});

export const me = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
});
