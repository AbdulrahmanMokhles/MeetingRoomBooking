using Domain.Models;

namespace Core.DTOs
{
    public class RoomDto : BaseClass
    {
        public string? Name { get; set; }
        public int Capacity { get; set; }
        public int Floor { get; set; }
    }
}
