import ApiError from "../utils/ApiError.js";

const errorMiddleware = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    error = new ApiError(
      error.statusCode || 500,
      error.message || "Internal Server Error"
    );
  }

  const response = {
    success: false,
    message: error.message,
    requestId: req.id, // SECURITY: Include request ID for debugging without exposing internals
  };

  if (error.errors?.length) {
    response.errors = error.errors;
  }

  // SECURITY: Never expose stack traces in any environment
  // Use proper error monitoring (Sentry, DataDog) instead
  if (process.env.EXPOSE_ERROR_STACK === 'true') {
    // Explicitly opt-in, never automatic
    response.stack = error.stack;
  }
  
  // SECURITY: Log full error details server-side only
  if (error.statusCode >= 500) {
    console.error(`[${req.id}] Server Error:`, {
      message: error.message,
      stack: error.stack,
      path: req.path,
      method: req.method,
    });
  }

  res.status(error.statusCode).json(response);
};

export default errorMiddleware;