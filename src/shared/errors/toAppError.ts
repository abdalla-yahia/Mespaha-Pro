import axios, { type AxiosError } from 'axios';
import { AppError } from './AppError';
import { ErrorCodes, type ErrorCode } from './codes';

/**
 * يحوّل أي خطأ (Axios أو غيره) إلى AppError موحّد.
 * القاعدة: لا يصل إلى الواجهة خطأ خام من الشبكة أبدًا.
 */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<unknown>;
    const status = axiosError.response?.status;
    if (axiosError.code === 'ECONNABORTED' || axiosError.code === 'ETIMEDOUT') {
      return new AppError({
        code: ErrorCodes.TIMEOUT,
        message: 'انتهت مهلة الطلب — تحقق من الاتصال وحاول مجددًا.',
        status,
        cause: error,
      });
    }
    if (axiosError.response) {
      const code: ErrorCode =
        status === 404
          ? ErrorCodes.NOT_FOUND
          : status === 401
            ? ErrorCodes.UNAUTHORIZED
            : status === 403
              ? ErrorCodes.FORBIDDEN
              : status !== undefined && status >= 500
                ? ErrorCodes.SERVER_ERROR
                : ErrorCodes.BAD_RESPONSE;
      return new AppError({
        code,
        message: `خدمة خارجية ردّت بالحالة ${String(status)}`,
        status,
        cause: error,
      });
    }
    if (axiosError.request) {
      return new AppError({
        code: ErrorCodes.NETWORK_ERROR,
        message: 'تعذّر الاتصال بالخدمة — تحقق من الاتصال بالإنترنت.',
        cause: error,
      });
    }
  }
  if (error instanceof Error) {
    return new AppError({ code: ErrorCodes.UNKNOWN, message: error.message, cause: error });
  }
  return new AppError({ code: ErrorCodes.UNKNOWN, message: 'حدث خطأ غير متوقع.', cause: error });
}
