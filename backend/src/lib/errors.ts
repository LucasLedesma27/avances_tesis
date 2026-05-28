export class AppError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}

export class TurnoNoDisponibleError extends AppError {
  constructor(message: string) {
    super(message, 409);
    this.name = "TurnoNoDisponibleError";
  }
}
