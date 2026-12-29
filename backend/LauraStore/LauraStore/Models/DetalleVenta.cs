using LauraStore.Models.Enums;

namespace LauraStore.Models;

public class DetalleVenta
{
    public int Id { get; set; }
    public int VentaId { get; set; }
    public Venta Venta { get; set; } = null!;

    public TipoArticulo TipoArticulo { get; set; }
    public int Cantidad { get; set; }
    public decimal PrecioUnitario { get; set; }
    public decimal Subtotal { get; set; }
    public bool EsPrecioLibre { get; set; }
}