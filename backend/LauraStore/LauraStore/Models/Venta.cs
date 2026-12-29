using LauraStore.Models.Enums;

namespace LauraStore.Models;

public class Venta
{
    public int Id { get; set; }
    public string? NumeroTicket { get; set; }
    public DateTime FechaHora { get; set; }
    public DateOnly FechaLocal { get; set; }

    public int CierreCajaId { get; set; }
    public CierreCaja CierreCaja { get; set; } = null!;

    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;

    public decimal Total { get; set; }
    public MetodoPago MetodoPago { get; set; }
    public decimal MontoEfectivo { get; set; }
    public decimal MontoPos { get; set; }
    public decimal EfectivoRecibido { get; set; }
    public decimal Cambio { get; set; }

    public EstadoVenta Estado { get; set; } = EstadoVenta.Emitida;
    public int? AnuladaPorId { get; set; }
    public Usuario? AnuladaPor { get; set; }
    public DateTime? AnuladaEn { get; set; }
    public string? MotivoAnulacion { get; set; }

    public List<DetalleVenta> Detalles { get; set; } = new();
}