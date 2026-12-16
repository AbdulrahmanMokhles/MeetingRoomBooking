namespace Core.DTOs
{
    public sealed class ApiError
    {
        public ApiError()
        {
        }

        public ApiError(string message)
        {
            Message = message;
        }

        public string Message { get; init; } = string.Empty;
    }
}
