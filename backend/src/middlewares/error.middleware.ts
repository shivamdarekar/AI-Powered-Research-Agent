import type { ErrorRequestHandler } from "express";

import { isHttpError } from "../utils/errors.js";

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (isHttpError(error)) {
    response.status(error.statusCode).json({
      error: error.message
    });
    return;
  }

  if (error instanceof Error) {
    response.status(500).json({
      error: error.message
    });
    return;
  }

  response.status(500).json({
    error: "Unknown server error"
  });
};