import config from "../config/env.js";

// Express only treats a middleware as an error handler when it has 4 parameters.
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "value"}`;
  }

  if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyValue || {});
    message = fields.length
      ? `Duplicate value for ${fields.join(", ")}`
      : "Duplicate field value";
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    const details = Object.values(err.errors || {}).map((item) => item.message);
    message = details.length ? details.join(". ") : "Validation failed";
  }

  // Hide unexpected internals outside development. Known 4xx errors stay specific.
  if (!err.isOperational && statusCode === 500 && config.nodeEnv !== "development") {
    message = "Internal server error";
  }

  const body = {
    success: false,
    message,
  };

  if (config.nodeEnv === "development") {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
};

export default errorHandler;
