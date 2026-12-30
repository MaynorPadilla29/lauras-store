namespace LauraStore.Dtos;

public record PiezaVitrinaDto(int Id, string FotoUrl, string? Nota, DateTime FechaPublicacion);

public record SeccionVitrinaDto(int Id, string Nombre, List<PiezaVitrinaDto> Piezas);

public class PublicarPiezaRequest
{
    public int SeccionId { get; set; }
    public string? Nota { get; set; }
    public IFormFile Foto { get; set; } = null!;
}