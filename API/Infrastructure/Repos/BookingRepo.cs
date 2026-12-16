using System.Net;
using Core.DTOs;
using Core.Interfaces;
using Domain.Models;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repos
{
    public class BookingRepo(AppDbContext context, TimeProvider timeProvider) : BaseRepo<Booking>(context), IBooking
    {
        private static readonly TimeSpan WorkdayStart = TimeSpan.FromHours(8);
        private static readonly TimeSpan WorkdayEnd = TimeSpan.FromHours(20);
        private static readonly TimeSpan MaxDuration = TimeSpan.FromHours(4);

        public async Task<ResultStatusDto> GetRoomBookingsAsync(
            int roomId,
            DateTime date,
            CancellationToken cancellationToken = default)
        {
            var roomExists = await _context.Rooms
                .AsNoTracking()
                .AnyAsync(r => r.Id == roomId, cancellationToken);

            if (!roomExists)
                return ResultStatusDto.Fail("Room not found.", HttpStatusCode.NotFound);

            var bookings = await _context.Bookings
                .AsNoTracking()
                .Where(b => b.RoomId == roomId && b.StartTime.Date == date.Date)
                .OrderBy(b => b.StartTime)
                .Select(b => new BookingDto
                {
                    Id = b.Id,
                    RoomId = b.RoomId,
                    Title = b.Title,
                    BookedBy = b.BookedBy,
                    StartTime = b.StartTime,
                    EndTime = b.EndTime,
                    CreatedAt = b.CreatedAt,
                    Room = new RoomDto
                    {
                        Id = b.Room.Id,
                        Name = b.Room.Name,
                        Capacity = b.Room.Capacity,
                        Floor = b.Room.Floor,
                        Slug = b.Room.Slug,
                        CreatedAt = b.Room.CreatedAt
                    }
                })
                .ToListAsync(cancellationToken);

            return ResultStatusDto.Succeed(bookings);
        }

        public async Task<ResultStatusDto> CreateAsync(
            AddBookingDto request,
            CancellationToken cancellationToken = default)
        {
            var title = request.Title?.Trim();
            var bookedBy = request.BookedBy?.Trim();

            if (string.IsNullOrWhiteSpace(title) || string.IsNullOrWhiteSpace(bookedBy))
            {
                return ResultStatusDto.Fail(
                    "A booking title and the name of the booker are required.");
            }

            if (request.EndTime <= request.StartTime)
            {
                return ResultStatusDto.Fail("End time must be after start time.");
            }

            if (request.StartTime.Date != request.EndTime.Date)
            {
                return ResultStatusDto.Fail("Bookings must start and end on the same day.");
            }

            if (request.StartTime.TimeOfDay < WorkdayStart ||
                request.EndTime.TimeOfDay > WorkdayEnd)
            {
                return ResultStatusDto.Fail("Bookings must be within working hours (08:00–20:00).");
            }

            if (request.EndTime - request.StartTime > MaxDuration)
            {
                return ResultStatusDto.Fail("A booking cannot exceed four hours.");
            }

            var now = timeProvider.GetLocalNow().DateTime;
            if (request.StartTime < now)
            {
                return ResultStatusDto.Fail("A booking cannot be made in the past.");
            }

            var room = await _context.Rooms
                .AsNoTracking()
                .FirstOrDefaultAsync(r => r.Id == request.RoomId, cancellationToken);

            if (room is null)
            {
                return ResultStatusDto.Fail("Room not found.", HttpStatusCode.NotFound);
            }

            var hasOverlap = await HasOverlapAsync(
                request.RoomId,
                request.StartTime,
                request.EndTime,
                cancellationToken);

            if (hasOverlap)
            {
                return ResultStatusDto.Fail(
                    "The room is already booked for the selected time.",
                    HttpStatusCode.Conflict);
            }

            var booking = new Booking
            {
                RoomId = request.RoomId,
                Title = title,
                BookedBy = bookedBy,
                StartTime = request.StartTime,
                EndTime = request.EndTime,
                CreatedAt = DateTime.UtcNow
            };

            await AddAsync(booking, cancellationToken);
            await SaveChangesAsync(cancellationToken);

            return ResultStatusDto.Succeed(
                ToDto(booking, room),
                statusCode: HttpStatusCode.Created);
        }

        public async Task<ResultStatusDto> CancelAsync(
            int bookingId,
            CancellationToken cancellationToken = default)
        {
            var booking = await GetByIdAsync(bookingId, cancellationToken);
            if (booking is null)
            {
                return ResultStatusDto.Fail("Booking not found.", HttpStatusCode.NotFound);
            }

            Remove(booking);
            await SaveChangesAsync(cancellationToken);

            return ResultStatusDto.Succeed(statusCode: HttpStatusCode.NoContent);
        }

        public async Task<bool> HasOverlapAsync(
            int roomId,
            DateTime startTime,
            DateTime endTime,
            CancellationToken cancellationToken = default)
        {
            return await _context.Bookings
                .AsNoTracking()
                .AnyAsync(
                    b => b.RoomId == roomId
                         && b.StartTime < endTime
                         && b.EndTime > startTime,
                    cancellationToken);
        }

        private static BookingDto ToDto(Booking booking, Room room) => new()
        {
            Id = booking.Id,
            RoomId = booking.RoomId,
            Title = booking.Title,
            BookedBy = booking.BookedBy,
            StartTime = booking.StartTime,
            EndTime = booking.EndTime,
            CreatedAt = booking.CreatedAt,
            UpdatedAt = booking.UpdatedAt,
            Slug = booking.Slug,
            Room = new RoomDto
            {
                Id = room.Id,
                Name = room.Name,
                Capacity = room.Capacity,
                Floor = room.Floor,
                Slug = room.Slug,
                CreatedAt = room.CreatedAt
            }
        };
    }
}
