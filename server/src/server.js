import mongoose from "mongoose";
import app from "./app.js";
import config from "./config/env.js";
import connectDB from "./config/db.js";

let server;
let shuttingDown = false;

const shutdown = async (signal, exitCode) => {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  console.log(`${signal} received. Closing HTTP server and MongoDB connection...`);

  const forceExit = setTimeout(() => {
    console.error("Graceful shutdown timed out. Forcing exit.");
    process.exit(1);
  }, 10000);
  forceExit.unref();

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await mongoose.disconnect();
    console.log("Shutdown complete");
    process.exit(exitCode);
  } catch (error) {
    console.error(`Shutdown failed: ${error.message}`);
    process.exit(1);
  }
};

process.on("SIGINT", () => {
  shutdown("SIGINT", 0);
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM", 0);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
  shutdown("unhandledRejection", 1);
});

const start = async () => {
  await connectDB();

  server = app.listen(config.port, () => {
    console.log(
      `Skill Swap API listening on port ${config.port} (${config.nodeEnv})`
    );
  });
};

start().catch((error) => {
  console.error(`Server failed to start: ${error.message}`);
  process.exit(1);
});
