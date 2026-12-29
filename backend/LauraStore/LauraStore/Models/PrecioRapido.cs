namespace LauraStore.Models;

public class PrecioRapido
{
    public int Id { get; set; }
    public decimal Monto { get; set; }
    public bool Activo { get; set; } = true;
}