using LauraStore.Models.Enums;

namespace LauraStore.Models;

public class CierreCaja
{
    public int Id { get; set; }
    public DateOnly Fecha { get; set; }
    public decimal MontoApertura { get; set; }
    public decimal? EfectivoContado { get; set; }
    public EstadoCierre Estado { get; set; } = EstadoCierre.Abierto;
    public int? CerradoPorId { get; set; }
    public Usuario? CerradoPor { get; set; }
    public DateTime? CerradoEn { get; set; }

    public List<Venta> Ventas { get; set; } = new();
}