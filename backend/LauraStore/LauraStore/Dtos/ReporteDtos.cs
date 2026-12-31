using LauraStore.Models.Enums;

namespace LauraStore.Dtos;

public record CajaDiaDto(
    DateOnly Fecha,
    int VentasEmitidas,
    decimal MontoApertura,
    decimal EfectivoCobrado,
    decimal PosCobrado,
    decimal EfectivoEsperado,
    decimal? EfectivoContado,
    decimal? Diferencia,
    string Estado,
    string? CerradoPor,
    DateTime? CerradoEn);

public record HistorialCajasDto(
    string Mes,
    int TotalDias,
    int DiasAbiertos,
    decimal TotalSobrante,
    decimal TotalFaltante,
    List<CajaDiaDto> Cajas);

public record VentaMesFilaDto(
    int Id,
    string? NumeroTicket,
    DateTime FechaHora,
    string Cajero,
    MetodoPago MetodoPago,
    decimal Total,
    decimal MontoEfectivo,
    decimal MontoPos,
    EstadoVenta Estado);

public record VentasMesDto(
    string Mes,
    int CantidadEmitidas,
    int CantidadAnuladas,
    decimal TotalVendido,
    decimal TotalEfectivo,
    decimal TotalPos,
    List<VentaMesFilaDto> Ventas);

public record DiaVentasDto(
    DateOnly Fecha,
    decimal Efectivo,
    decimal Pos,
    decimal Total,
    int Cantidad);

public record ResumenVentasDto(
    string Mes,
    int CantidadVentas,
    int CantidadAnuladas,
    decimal TotalVendido,
    decimal TotalEfectivo,
    decimal TotalPos,
    decimal TicketPromedio,
    List<DiaVentasDto> Dias);

public record GastoCategoriaDto(
    CategoriaGasto Categoria,
    decimal Total,
    int Cantidad,
    decimal Porcentaje);

public record GastosCategoriaDto(
    string Mes,
    decimal TotalGeneral,
    List<GastoCategoriaDto> Categorias);

public record VentaAnuladaDto(
    string? NumeroTicket,
    DateTime FechaVenta,
    decimal Total,
    MetodoPago MetodoPago,
    string AnuladaPor,
    DateTime? AnuladaEn,
    string? Motivo);

public record AccionAuditoriaDto(
    DateTime Fecha,
    string Usuario,
    string Accion,
    string Entidad,
    string? Detalle);

public record AnulacionesAuditoriaDto(
    string Mes,
    List<VentaAnuladaDto> VentasAnuladas,
    List<AccionAuditoriaDto> Acciones);