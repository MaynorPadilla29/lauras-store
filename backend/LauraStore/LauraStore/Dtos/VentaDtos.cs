using LauraStore.Models.Enums;

namespace LauraStore.Dtos;

public record LineaVentaRequest(
    TipoArticulo Tipo,
    int Cantidad,
    decimal PrecioUnitario);

public record CrearVentaRequest(
    List<LineaVentaRequest> Lineas,
    MetodoPago MetodoPago,
    decimal MontoPos,
    decimal EfectivoRecibido);

public record LineaVentaDto(
    TipoArticulo Tipo,
    int Cantidad,
    decimal PrecioUnitario,
    decimal Subtotal,
    bool EsPrecioLibre);

public record VentaCreadaDto(
    int Id,
    string NumeroTicket,
    DateTime FechaHora,
    decimal Total,
    MetodoPago MetodoPago,
    decimal MontoEfectivo,
    decimal MontoPos,
    decimal EfectivoRecibido,
    decimal Cambio,
    List<LineaVentaDto> Lineas);

public record AnularVentaRequest(string Motivo);

public record VentaResumenDto(
    int Id,
    string? NumeroTicket,
    DateTime FechaHora,
    decimal Total,
    MetodoPago MetodoPago,
    decimal MontoEfectivo,
    decimal MontoPos,
    decimal EfectivoRecibido,
    decimal Cambio,
    EstadoVenta Estado,
    string? MotivoAnulacion,
    List<LineaVentaDto> Lineas);