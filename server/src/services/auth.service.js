import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import config from "../config/env.js";

const INVALID_LOGIN = "Invalid email or password";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const signAccessToken = (id) =>
  jwt.sign({ id: id.toString() }, config.jwtAccessSecret, {
    expiresIn: config.jwtAccessExpires,
    algorithm: "HS256",
  });

const signRefreshToken = (id) =>
  jwt.sign({ id: id.toString() }, config.jwtRefreshSecret, {
    expiresIn: config.jwtRefreshExpires,
    algorithm: "HS256",
  });

const storeRefreshToken = (userId, refreshToken) =>
  User.updateOne(
    { _id: userId },
    {
      $push: {
        refreshTokens: {
          $each: [hashToken(refreshToken)],
          $slice: -5,
        },
      },
    }
  );

export const register = async ({ name, email, password }) => {
  const user = await User.create({ name, email, password });
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  await storeRefreshToken(user._id, refreshToken);

  return { user: user.toJSON(), accessToken, refreshToken };
};

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new AppError(INVALID_LOGIN, 401);
  }

  const matches = await user.comparePassword(password);
  if (!matches) {
    throw new AppError(INVALID_LOGIN, 401);
  }

  if (!user.isActive) {
    throw new AppError("This account is inactive", 403);
  }

  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  await storeRefreshToken(user._id, refreshToken);
  user.password = undefined;

  return { user: user.toJSON(), accessToken, refreshToken };
};

export const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError("Invalid refresh token", 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, config.jwtRefreshSecret, {
      algorithms: ["HS256"],
    });
  } catch {
    throw new AppError("Invalid refresh token", 401);
  }

  const oldHash = hashToken(refreshToken);
  const newRefreshToken = signRefreshToken(decoded.id);
  const newHash = hashToken(newRefreshToken);

  const updated = await User.findOneAndUpdate(
    { _id: decoded.id, refreshTokens: oldHash, isActive: true },
    [
      {
        $set: {
          refreshTokens: {
            $slice: [
              {
                $concatArrays: [
                  {
                    $filter: {
                      input: { $ifNull: ["$refreshTokens", []] },
                      as: "token",
                      cond: { $ne: ["$$token", oldHash] },
                    },
                  },
                  [newHash],
                ],
              },
              -5,
            ],
          },
        },
      },
    ]
  );

  if (!updated) {
    const user = await User.findById(decoded.id).select("+refreshTokens");
    if (!user) {
      throw new AppError("Invalid refresh token", 401);
    }

    if (!user.refreshTokens.includes(oldHash)) {
      await User.updateOne({ _id: user._id }, { $set: { refreshTokens: [] } });
      throw new AppError("Invalid refresh token", 401);
    }

    if (!user.isActive) {
      throw new AppError("This account is inactive", 403);
    }

    throw new AppError("Invalid refresh token", 401);
  }

  return {
    accessToken: signAccessToken(decoded.id),
    refreshToken: newRefreshToken,
  };
};

export const logout = async (refreshToken) => {
  if (!refreshToken) {
    return;
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, config.jwtRefreshSecret, {
      algorithms: ["HS256"],
    });
  } catch (error) {
    if (error.name !== "TokenExpiredError") {
      return;
    }
    decoded = jwt.decode(refreshToken);
  }

  if (!decoded?.id) {
    return;
  }

  await User.updateOne(
    { _id: decoded.id },
    { $pull: { refreshTokens: hashToken(refreshToken) } }
  );
};
