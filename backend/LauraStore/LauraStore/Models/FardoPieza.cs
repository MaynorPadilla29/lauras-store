namespace LauraStore.Models;

public class FardoPieza
{
    public int Id { get; set; }
    public int FardoId { get; set; }
    public Fardo Fardo { get; set; } = null!;
    public decimal Precio { get; set; }
    public int Cantidad { get; set; }
}