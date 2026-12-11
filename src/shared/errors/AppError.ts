import type { ErrorCode } from './codes';

/**
 * خطأ التطبيق الموحّد — كل فشل شبكة أو API أو تحقق يتحوّل إلى هذا النوع،
 * فتعرضه الواجهة برسالة واحدة مفهومة بدل NaN أو undefined.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number | undefined;
  override readonly cause: unknown;

  constructor({
    code,
    message,
    status,
    cause,
  }: {
    code: ErrorCode;
    message: string;
    status?: number | undefined;
    cause?: unknown;
  }) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.cause = cause;
  }
}

/** هل هذا الخطأ من نوع AppError؟ */
export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
