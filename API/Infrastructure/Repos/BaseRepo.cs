using Core.Interfaces;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repos
{
    public class BaseRepo<T>(AppDbContext context) : IRepository<T> where T : class
    {
        protected readonly AppDbContext _context = context ?? throw new ArgumentNullException(nameof(context));
        protected readonly DbSet<T> Entities = context.Set<T>();

        public virtual async Task<T?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        {
            return await Entities.FindAsync(id, cancellationToken);
        }

        public virtual async Task AddAsync(T entity, CancellationToken cancellationToken = default)
        {
            await Entities.AddAsync(entity, cancellationToken);
        }

        public virtual void Update(T entity)
        {
            Entities.Update(entity);
        }

        public virtual void Remove(T entity)
        {
            Entities.Remove(entity);
        }

        public virtual async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            return await _context.SaveChangesAsync(cancellationToken);
        }

    }
}
