/**
 * Shape of the error payload returned by the API.
 * Booking-rule and validation errors use `{ message }`; `detail` and `title`
 * cover ASP.NET Core problem-details responses as a fallback.
 */
export interface ApiError {
  message?: string;
  detail?: string;
  title?: string;
}
