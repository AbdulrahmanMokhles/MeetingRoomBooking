using Domain.Models;
using System.ComponentModel.DataAnnotations;

namespace Core.DTOs
{
    public class BaseBookingDto
    {
        public string? Title { get; set; }
        public string? BookedBy { get; set; }
        [Required(ErrorMessage = "Start time is required.")]
        public DateTime StartTime { get; set; }
        [Required(ErrorMessage = "End time is required.")]
        public DateTime EndTime { get; set; }
    }

    public class BookingDto : BaseBookingDto
    {
        public int Id { get; set; }
        public int RoomId { get; set; }
        public RoomDto? Room { get; set; }
        public DateTime? CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public string? Slug { get; set; }
    }

    public class AddBookingDto : BaseBookingDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "A valid room is required.")]
        public int RoomId { get; set; }
    }
}
