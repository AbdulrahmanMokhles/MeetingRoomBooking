using Core.DTOs;
using Core.Interfaces;
using Domain.Models;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repos
{
    public class RoomRepo(AppDbContext context) : BaseRepo<Room>(context), IRoom
    {
        public async Task<IReadOnlyList<RoomDto>> GetRoomsList(CancellationToken cancellationToken = default)
        {
            return await _context.Rooms
                .AsNoTracking()
                .Select(r => new RoomDto
                {
                    Id = r.Id,
                    Name = r.Name,
                    Capacity = r.Capacity,
                    Floor = r.Floor,
                    Slug = r.Slug,
                    CreatedAt = r.CreatedAt
                })
                .OrderBy(r => r.CreatedAt)
                .ToListAsync(cancellationToken);

        }

        public async Task<IReadOnlyList<Room>> GetByMinCapacityAsync(int minCapacity, CancellationToken cancellationToken = default)
        {
            return await _context.Rooms
                .AsNoTracking()
                .Where(r => r.Capacity >= minCapacity)
                .OrderBy(r => r.Name)
                .ToListAsync(cancellationToken);
        }
    }
}
