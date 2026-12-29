using LauraStore.Models.Enums;

namespace LauraStore.Models;

public class Gasto
{
    public int Id { get; set; }
    public DateOnly Fecha { get; set; }
    public CategoriaGasto Categoria { get; set; }
    public decimal Monto { get; set; }
    public string? Descripcion { get; set; }
    public string? NumeroFactura { get; set; }
    public string? Rtn { get; set; }
    public string? FotoUrl { get; set; }
    public EstadoGasto Estado { get; set; } = EstadoGasto.Activo;

    public int CreadoPorId { get; set; }
    public Usuario CreadoPor { get; set; } = null!;
    public DateTime CreadoEn { get; set; }

    public Fardo? Fardo { get; set; }
}
