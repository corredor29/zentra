using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Common;

namespace Application.Contracts.Repositories.Common
{
    public interface IRepository<T> where T : BaseEntity
    {
        Task<T?> GetByIdAsync(Guid id);
        Task<IReadOnlyList<T>> GetAllAsync();
        Task AddAsync(T entity);
        void Update(T entity);
        void Delete(T entity);
    }
}