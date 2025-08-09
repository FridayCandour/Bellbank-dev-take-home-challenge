export class CustomAPIError extends Error {
  status: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.status = statusCode;
  }
}
