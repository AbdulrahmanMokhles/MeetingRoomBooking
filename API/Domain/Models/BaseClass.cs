namespace Domain.Models
{
    public class BaseClass
    {
        public int Id { get; set; }
        public DateTime? CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public string Slug { get; set; } = Guid.NewGuid().ToString().Substring(0, 6);
    }
}
