import { ZodError } from "zod";
import AppError from "../utils/AppError.js";

const formatIssue = (issue) => {
  if (issue.code === "unrecognized_keys" && Array.isArray(issue.keys)) {
    const label = issue.keys.length > 1 ? "fields" : "field";
    return `Cannot update ${label}: ${issue.keys.join(", ")}`;
  }

  const path = issue.path?.length ? `${issue.path.join(".")}: ` : "";
  return `${path}${issue.message}`;
};

const validate = (schemas) => (req, res, next) => {
  try {
    if (schemas.body) {
      req.body = schemas.body.parse(req.body);
    }
    if (schemas.params) {
      req.params = schemas.params.parse(req.params);
    }
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      const message = error.issues.map(formatIssue).join(". ");
      return next(new AppError(message || "Validation failed", 400));
    }
    next(error);
  }
};

export default validate;
