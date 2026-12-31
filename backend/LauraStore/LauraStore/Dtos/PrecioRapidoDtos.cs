namespace LauraStore.Dtos;

public record PrecioRapidoDto(int Id, decimal Monto, bool Activo);
public record CrearPrecioRapidoRequest(decimal Monto);
public record CambiarActivoRequest(bool Activo);