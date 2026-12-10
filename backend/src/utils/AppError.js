class AppError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.isOperational = true;
  }
  static badRequest(m, e) { return new AppError(400, m, e); }
  static unauthorized(m = 'Authentication required') { return new AppError(401, m); }
  static forbidden(m = 'You do not have permission to perform this action') { return new AppError(403, m); }
  static notFound(m = 'Resource not found') { return new AppError(404, m); }
  static conflict(m) { return new AppError(409, m); }
}
module.exports = AppError;
