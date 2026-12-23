using System;
using Domain.Common;
using Domain.Entities.Identity;
using Domain.ValueObjects.Productivity.Activity;

namespace Domain.Entities.Productivity
{
    public class Activity : BaseEntity
    {
        public Guid UserId { get; private set; }
        public ActivityTitle Title { get; private set; } = null!;
        public DetailedNotes DetailedNotes { get; private set; } = null!;
        public EstimatedDurationMinutes EstimatedDurationMinutes { get; private set; } = null!;
        public CognitiveLoadLevel CognitiveLoadLevel { get; private set; } = null!;
        public bool IsCompleted { get; private set; }
        public DateTimeOffset CreatedAt { get; private set; }
        public DateTimeOffset? CompletedAt { get; private set; }

        public User User { get; private set; } = null!;

        private Activity() { }

        public Activity(
            Guid userId,
            ActivityTitle title,
            DetailedNotes? detailedNotes = null,
            EstimatedDurationMinutes? estimatedDurationMinutes = null,
            CognitiveLoadLevel? cognitiveLoadLevel = null)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));

            UserId = userId;
            Title = title ?? throw new ArgumentNullException(nameof(title));
            DetailedNotes = detailedNotes ?? new DetailedNotes(string.Empty);
            EstimatedDurationMinutes = estimatedDurationMinutes ?? new EstimatedDurationMinutes(30);
            CognitiveLoadLevel = cognitiveLoadLevel ?? new CognitiveLoadLevel(2);
            IsCompleted = false;
            CreatedAt = DateTimeOffset.UtcNow;
        }

        public void UpdateDetails(
            ActivityTitle title,
            DetailedNotes notes,
            EstimatedDurationMinutes duration,
            CognitiveLoadLevel loadLevel)
        {
            Title = title ?? throw new ArgumentNullException(nameof(title));
            DetailedNotes = notes ?? throw new ArgumentNullException(nameof(notes));
            EstimatedDurationMinutes = duration ?? throw new ArgumentNullException(nameof(duration));
            CognitiveLoadLevel = loadLevel ?? throw new ArgumentNullException(nameof(loadLevel));
        }

        public void Complete()
        {
            if (!IsCompleted)
            {
                IsCompleted = true;
                CompletedAt = DateTimeOffset.UtcNow;
            }
        }

        public void Reopen()
        {
            IsCompleted = false;
            CompletedAt = null;
        }
    }
}