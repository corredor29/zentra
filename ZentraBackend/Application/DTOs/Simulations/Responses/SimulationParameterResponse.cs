namespace Application.DTOs.Simulations.Responses
{
    public record SimulationParameterResponse(
        string ParameterKey,
        decimal ParameterNumericValue
    );
}
