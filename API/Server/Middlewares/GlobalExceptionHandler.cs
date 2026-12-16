using Core.DTOs;
using Microsoft.AspNetCore.Diagnostics;
using System.Net;
using System.Net.Mail;

namespace Server.Middlewares
{
    internal sealed class GlobalExceptionHandler() : IExceptionHandler
    {
        public async ValueTask<bool> TryHandleAsync(
            HttpContext context,
            Exception exception,
            CancellationToken cancellationToken)
        {
            var (statusCode, message) = GetErrorFromException(exception);
            context.Response.StatusCode = (int)statusCode;
            await context.Response.WriteAsJsonAsync(
                new ApiError(message),
                cancellationToken);

            return true;
        }

        private static (HttpStatusCode StatusCode, string Message) GetErrorFromException(Exception exception)
        {
            return exception switch
            {
                SmtpException => (HttpStatusCode.BadRequest, "Failed to send email."),
                ArgumentNullException => (HttpStatusCode.BadRequest, "The request is invalid."),
                ArgumentException => (HttpStatusCode.BadRequest, "The request is invalid."),
                KeyNotFoundException => (HttpStatusCode.NotFound, "The requested resource was not found."),
                InvalidOperationException => (HttpStatusCode.Conflict, "The request could not be completed because of a conflict."),
                TimeoutException => (HttpStatusCode.RequestTimeout, "The request timed out. Please try again."),
                _ => (HttpStatusCode.InternalServerError, "An unexpected error occurred. Please try again.")
            };
        }
    }
}
