using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Productivity;
using Application.DTOs.Productivity.Responses;
using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivityTag;

namespace Application.Services.Productivity
{
    public class ActivityTagService : IActivityTagService
    {
        private readonly IUnitOfWork _unitOfWork;

        public ActivityTagService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<ActivityTagResponse>> GetByUserIdAsync(Guid userId)
        {
            var tags = await _unitOfWork.ActivityTags.GetByUserIdAsync(userId);
            return tags.Select(ToDto).ToList();
        }

        public async Task<(ActivityTagResponse Tag, bool Created)> CreateOrGetByNameAsync(
            Guid userId,
            string name,
            string colorHex = "#6366F1")
        {
            var nameVo = new TagName(name);
            var existingTags = await _unitOfWork.ActivityTags.GetByUserIdAsync(userId);
            var existing = existingTags.FirstOrDefault(t =>
                string.Equals(t.Name.Value, nameVo.Value, StringComparison.OrdinalIgnoreCase));

            if (existing is not null)
                return (ToDto(existing), false);

            var newTag = new ActivityTag(
                userId,
                nameVo,
                new TagColorHex(colorHex)
            );

            await _unitOfWork.ActivityTags.AddAsync(newTag);
            await _unitOfWork.SaveChangesAsync();

            return (ToDto(newTag), true);
        }

        public async Task DeleteAsync(Guid userId, Guid tagId)
        {
            var tag = await _unitOfWork.ActivityTags.GetByIdAsync(tagId);
            if (tag is null || tag.UserId != userId)
                return;

            _unitOfWork.ActivityTags.Delete(tag);
            await _unitOfWork.SaveChangesAsync();
        }

        private static ActivityTagResponse ToDto(ActivityTag entity) => new(
            entity.Id,
            entity.Name.Value,
            entity.ColorHex.Value
        );
    }
}