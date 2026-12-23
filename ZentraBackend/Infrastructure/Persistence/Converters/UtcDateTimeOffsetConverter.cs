using System;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Infrastructure.Persistence.Converters
{
    // Npgsql rechaza en timestamptz cualquier hora con desfase distinto de cero, y los clientes envían su hora local (-05:00).
    public class UtcDateTimeOffsetConverter : ValueConverter<DateTimeOffset, DateTimeOffset>
    {
        public UtcDateTimeOffsetConverter()
            : base(value => value.ToUniversalTime(), value => value)
        {
        }
    }
}
