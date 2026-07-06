import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (process.env.NODE_ENV !== "production") console.warn(err);
  const status = err.statusCode || 500;
  res.status(status).json({
    message: status === 500 ? "Something went wrong" : err.message,
    details: process.env.NODE_ENV === "production" ? undefined : err.message
  });
};
