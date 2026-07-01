export class AppError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status = 500, code = "APP_ERROR", details?: unknown) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class TurnoNoDisponibleError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 409, "TURNO_NO_DISPONIBLE", details);
    this.name = "TurnoNoDisponibleError";
  }
}

export function badRequest(message: string, details?: unknown) {
  return new AppError(message, 400, "BAD_REQUEST", details);
}

export function notFoundError(message: string) {
  return new AppError(message, 404, "NOT_FOUND");
}

export function conflict(message: string, details?: unknown) {
  return new AppError(message, 409, "CONFLICT", details);
}
