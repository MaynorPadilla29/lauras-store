namespace LauraStore.Dtos;

public record CajaHoyDto(
    int Id,
    DateOnly Fecha,
    decimal MontoApertura,
    string Estado,
    int CantidadVentas,
    int CantidadAnuladas,
    decimal TotalVendido,
    decimal TotalEfectivo,
    decimal TotalPos,
    decimal EfectivoEsperado,
    decimal? EfectivoContado,
    decimal? Diferencia,
    DateTime? CerradoEn);

public record AperturaRequest(decimal MontoApertura);
public record CerrarCajaRequest(decimal EfectivoContado);
public record ReabrirCajaRequest(string Motivo, DateOnly? Fecha);