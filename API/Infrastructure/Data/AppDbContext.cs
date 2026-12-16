using Domain.Models;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data
{
    public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
    {
        public DbSet<Room> Rooms { get; set; }
        public DbSet<Booking> Bookings { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Room>().HasData(
                new Room
                {
                    Id = 1,
                    Name = "Atlas",
                    Capacity = 8,
                    Floor = 1,
                    Slug = "atlas",
                    CreatedAt = new DateTime(2026, 12, 15, 8, 0, 0, DateTimeKind.Utc)
                },
                new Room
                {
                    Id = 2,
                    Name = "Nile",
                    Capacity = 12,
                    Floor = 2,
                    Slug = "nile",
                    CreatedAt = new DateTime(2026, 12, 15, 8, 1, 0, DateTimeKind.Utc)
                },
                new Room
                {
                    Id = 3,
                    Name = "Oasis",
                    Capacity = 6,
                    Floor = 1,
                    Slug = "oasis",
                    CreatedAt = new DateTime(2026, 12, 15, 8, 2, 0, DateTimeKind.Utc)
                },
                new Room
                {
                    Id = 4,
                    Name = "Pyramid",
                    Capacity = 20,
                    Floor = 3,
                    Slug = "pyramid",
                    CreatedAt = new DateTime(2026, 12, 15, 8, 3, 0, DateTimeKind.Utc)
                },
                new Room
                {
                    Id = 5,
                    Name = "Delta",
                    Capacity = 10,
                    Floor = 2,
                    Slug = "delta",
                    CreatedAt = new DateTime(2026, 12, 15, 8, 4, 0, DateTimeKind.Utc)
                });
        }
    }
}
