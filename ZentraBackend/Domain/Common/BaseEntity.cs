using Domain.Exceptions;

namespace Domain.Common;

public abstract class BaseEntity
{
    public Guid Id { get; protected set; } = Guid.NewGuid();

    protected BaseEntity() { }

    protected BaseEntity(Guid id)
    {
        if (id == Guid.Empty)
            throw new DomainException("El identificador de la entidad no puede estar vacío.");

        Id = id;
    }

    public override bool Equals(object? obj)
    {
        if (obj is not BaseEntity other)
            return false;

        if (ReferenceEquals(this, other))
            return true;

        if (GetType() != other.GetType())
            return false;

        return Id == other.Id;
    }

    public override int GetHashCode() => Id.GetHashCode();
}