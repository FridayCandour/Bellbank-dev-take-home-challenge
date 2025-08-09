import { StatusCodes } from "http-status-codes";
import { CustomAPIError } from "./custom-api.ts";

export class BadRequestError extends CustomAPIError {
  statusCode: any;
  constructor(message: string) {
    super(message);
    this.statusCode = StatusCodes.BAD_REQUEST;
  }
}
