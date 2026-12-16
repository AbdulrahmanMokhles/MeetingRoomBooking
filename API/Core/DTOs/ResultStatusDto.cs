using System.Net;

namespace Core.DTOs
{
    public class ResultStatusDto
    {
        public ResultStatusDto()
        {
        }

        public ResultStatusDto(bool success, string? message, HttpStatusCode statusCode, object? data)
        {
            Success = success;
            Message = message;
            StatusCode = statusCode;
            Data = data;
        }

        public bool Success { get; set; }
        public string? Message { get; set; }
        public HttpStatusCode StatusCode { get; set; }
        public object? Data { get; set; }

        public static ResultStatusDto Succeed(
            object? data = null,
            string? message = null,
            HttpStatusCode statusCode = HttpStatusCode.OK)
        {
            return new ResultStatusDto(true, message, statusCode, data);
        }

        public static ResultStatusDto Fail(
            string message,
            HttpStatusCode statusCode = HttpStatusCode.BadRequest)
        {
            return new ResultStatusDto(false, message, statusCode, null);
        }
    }
}
