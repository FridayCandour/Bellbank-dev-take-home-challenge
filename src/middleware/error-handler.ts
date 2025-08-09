import type { NextFunction, Request, Response } from "express";
const errorHandlerMiddleware = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  //custom error object to handle non custom errors
  let customError = {
    statusCode: err.statusCode || 500,
    msg: err.message || "Something went wrong try again later",
  };
  console.log({ customError, path: _req.url, body: _req.body });

  if (err.code && err.code === 11000) {
    customError.msg = `User with this ${
      Object.keys(
        err.keyValue,
      )
    } already exists`;
    customError.statusCode = 400;
  }

  if (err.name === "CastError") {
    customError.msg = "You imputed an Invalid id";
    customError.statusCode = 400;
  }

  if (err.name === "ValidationError") {
    customError.msg = Object.values(err.errors)
      .map((item: any) => item.message)
      .join(", ");
    customError.statusCode = 400;
  }

  return res
    .status(customError.statusCode)
    .json({ msg: customError.msg, ok: false });
};

export default errorHandlerMiddleware;
