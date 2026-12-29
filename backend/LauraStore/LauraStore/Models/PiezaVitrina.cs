namespace LauraStore.Models;

public class PiezaVitrina
{
    public int Id { get; set; }

    public int SeccionVitrinaId { get; set; }
    public SeccionVitrina SeccionVitrina { get; set; } = null!;

    public string FotoUrl { get; set; } = string.Empty;
    public string? Nota { get; set; }
    public DateTime FechaPublicacion { get; set; }

    public int PublicadoPorId { get; set; }
    public Usuario PublicadoPor { get; set; } = null!;
}