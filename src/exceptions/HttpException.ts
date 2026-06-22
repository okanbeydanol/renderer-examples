/**
 *
 */
export class HttpException extends Error {
  status: number;
  message: string;

  /**
   * Creates an instance of HttpException with a specific HTTP status code and error message.
   * @param {number} status - The HTTP status code associated with the exception.
   * @param {string} message - The error message describing the exception.
   */
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.message = message;
  }
}
