using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Identity;

namespace Application.Contracts.Repositories.Identity
{
    public interface IUserRepository : IRepository<User>
    {
        Task<User?> GetByEmailAsync(string email);
        Task<bool> ExistsByEmailAsync(string email);
    }
}