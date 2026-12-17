import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/health", (req, res) => {
  const db =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  res.status(200).json({
    success: true,
    message: "Skill Swap API is running",
    uptime: Math.floor(process.uptime()),
    db,
    timestamp: new Date().toISOString(),
  });
});

export default router;
