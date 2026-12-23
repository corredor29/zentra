using System.Threading.Tasks;
using Application.Contracts.Repositories.Identity;
using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.User;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Identity
{
    public class UserRepository : Repository<User>, IUserRepository
    {
        public UserRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            var emailVo = new Email(email);
            return await _dbSet.FirstOrDefaultAsync(u => u.Email == emailVo);
        }

        public async Task<bool> ExistsByEmailAsync(string email)
        {
            var emailVo = new Email(email);
            return await _dbSet.AnyAsync(u => u.Email == emailVo);
        }
    }
}