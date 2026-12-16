using Core.DTOs;
using Domain.Models;

namespace Core.Interfaces
{
    public interface IRoom : IRepository<Room>
    {
        Task<IReadOnlyList<RoomDto>> GetRoomsList(CancellationToken cancellationToken = default);

        Task<IReadOnlyList<Room>> GetByMinCapacityAsync(int minCapacity, CancellationToken cancellationToken = default);
    }
}
