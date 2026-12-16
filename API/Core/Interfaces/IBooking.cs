using Core.DTOs;
using Domain.Models;

namespace Core.Interfaces
{
    public interface IBooking : IRepository<Booking>
    {
        Task<ResultStatusDto> GetRoomBookingsAsync(
            int roomId,
            DateTime date,
            CancellationToken cancellationToken = default);

        Task<ResultStatusDto> CreateAsync(
            AddBookingDto request,
            CancellationToken cancellationToken = default);

        Task<ResultStatusDto> CancelAsync(
            int bookingId,
            CancellationToken cancellationToken = default);

        Task<bool> HasOverlapAsync(
            int roomId,
            DateTime startTime,
            DateTime endTime,
            CancellationToken cancellationToken = default);
    }
}
