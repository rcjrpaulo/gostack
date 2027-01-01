/** Business rule error: it becomes an HTTP response with this code and this message. */
class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);

    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export default AppError;
