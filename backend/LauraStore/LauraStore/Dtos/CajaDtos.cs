namespace LauraStore.Dtos;

public record CajaHoyDto(
    int Id,
    DateOnly Fecha,
    decimal MontoApertura,
    string Estado,
    decimal TotalVendido
);