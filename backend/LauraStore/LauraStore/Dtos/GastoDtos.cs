using LauraStore.Models.Enums;

namespace LauraStore.Dtos;

public record CrearGastoRequest(
    DateOnly Fecha,
    CategoriaGasto Categoria,
    decimal Monto,
    string? Descripcion,
    string? NumeroFactura,
    string? Rtn);

public record AnularGastoRequest(string Motivo);

public record SubirFotoRequest(IFormFile Foto);

public record GastoDto(
    int Id,
    DateOnly Fecha,
    CategoriaGasto Categoria,
    decimal Monto,
    string? Descripcion,
    string? NumeroFactura,
    string? Rtn,
    string? FotoUrl,
    EstadoGasto Estado,
    string CreadoPor,
    DateTime CreadoEn,
    int? FardoId);

public record ListaGastosDto(
    DateOnly Desde,
    DateOnly Hasta,
    decimal TotalActivo,
    List<GastoDto> Gastos);

public record FardoPiezaRequest(decimal Precio, int Cantidad);

public record CrearFardoRequest(
    DateOnly Fecha,
    TipoFardo Tipo,
    decimal CostoTotal,
    int PiezasMerma,
    DateOnly? FechaClasificacion,
    string? Nota,
    string? NumeroFactura,
    string? Rtn,
    List<FardoPiezaRequest> Piezas);

public record FardoPiezaDto(decimal Precio, int Cantidad, decimal Subtotal);

public record FardoDto(
    int Id,
    int GastoId,
    DateOnly Fecha,
    TipoFardo Tipo,
    decimal Costo,
    int PiezasMerma,
    int TotalPiezas,
    decimal ValorProyectado,
    decimal UtilidadProyectada,
    string? Nota,
    DateOnly? FechaClasificacion,
    EstadoGasto EstadoGasto,
    string? NumeroFactura,
    string? Rtn,
    string? FotoUrl,
    List<FardoPiezaDto> Piezas);

public record ListaFardosDto(
    DateOnly Desde,
    DateOnly Hasta,
    decimal TotalCosto,
    decimal TotalValorProyectado,
    List<FardoDto> Fardos);
public record ActualizarFardoRequest(
    TipoFardo Tipo,
    int PiezasMerma,
    DateOnly? FechaClasificacion,
    string? Nota,
    List<FardoPiezaRequest> Piezas);