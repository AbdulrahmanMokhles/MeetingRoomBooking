const FALLBACK_MESSAGE = 'Something went wrong. Please try again.';
const NETWORK_ERROR_MESSAGE =
  'Unable to reach the server. Please make sure the API is running and try again.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readMessage(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function readValidationMessage(value: unknown): string | null {
  if (!isRecord(value)) {
    return null;
  }

  for (const entry of Object.values(value)) {
    const candidates = Array.isArray(entry) ? entry : [entry];

    for (const candidate of candidates) {
      const message = readMessage(candidate);
      if (message) {
        return message;
      }
    }
  }

  return null;
}

/**
 * Reads a user-displayable message from an `Error` or an `HttpErrorResponse`.
 * Supports `{ message }`, ASP.NET Core problem-details shapes and validation
 * error dictionaries, plus network failures where the server is unreachable.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback: string = FALLBACK_MESSAGE
): string {
  if (typeof error === 'string') {
    return readMessage(error) ?? fallback;
  }

  if (!isRecord(error)) {
    return fallback;
  }

  if (error['status'] === 0) {
    return NETWORK_ERROR_MESSAGE;
  }

  const body = error['error'];

  if (typeof body === 'string') {
    return readMessage(body) ?? readMessage(error['message']) ?? fallback;
  }

  if (isRecord(body)) {
    return (
      readMessage(body['message']) ??
      readMessage(body['detail']) ??
      readValidationMessage(body['errors']) ??
      readMessage(body['title']) ??
      readMessage(error['message']) ??
      fallback
    );
  }

  return readMessage(error['message']) ?? fallback;
}
