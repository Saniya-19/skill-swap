import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import User from "../models/User.js";

const publicProfile = (user) => ({
  _id: user._id,
  name: user.name,
  bio: user.bio,
  ratingAvg: user.ratingAvg,
  ratingCount: user.ratingCount,
  createdAt: user.createdAt,
});

export const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select("name bio ratingAvg ratingCount createdAt")
    .lean();

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.status(200).json({ success: true, user: publicProfile(user) });
});

export const updateMe = asyncHandler(async (req, res) => {
  const updates = {};
  if (Object.prototype.hasOwnProperty.call(req.body, "name")) {
    updates.name = req.body.name;
  }
  if (Object.prototype.hasOwnProperty.call(req.body, "bio")) {
    updates.bio = req.body.bio;
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  res.status(200).json({ success: true, user });
});
