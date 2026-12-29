using LauraStore.Models.Enums;

namespace LauraStore.Models;

public class Fardo
{
    public int Id { get; set; }

    public int GastoId { get; set; }
    public Gasto Gasto { get; set; } = null!;

    public TipoFardo Tipo { get; set; }
    public int PiezasMerma { get; set; }
    public string? Nota { get; set; }
    public DateOnly? FechaClasificacion { get; set; }

    public int CreadoPorId { get; set; }
    public Usuario CreadoPor { get; set; } = null!;
    public DateTime CreadoEn { get; set; }

    public List<FardoPieza> Piezas { get; set; } = new();
}