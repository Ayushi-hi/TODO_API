const errorHandler = (err, req, res, next) => {
  if (process.env.NODE_ENV === "development") console.error("Error:", err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 400;
    message = `Invalid ID format: "${err.value}"`;
  }
  if (err.code === 11000) {
    statusCode = 409;
    message = `Duplicate value for field: "${Object.keys(err.keyValue)[0]}"`;
  }
  if (err.name === "ValidationError") {
    statusCode = 400;
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
