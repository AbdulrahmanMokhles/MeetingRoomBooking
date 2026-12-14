namespace Domain.Models
{
    public class Booking : BaseClass
    {
        public string? Title { get; set; }
        public string? BookedBy { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public int RoomId { get; set; }
        public Room Room { get; set; }
    }
}
