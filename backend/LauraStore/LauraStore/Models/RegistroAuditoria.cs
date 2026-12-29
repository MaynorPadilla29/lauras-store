namespace LauraStore.Models;

public class RegistroAuditoria
{
    public long Id { get; set; }
    public int? UsuarioId { get; set; }
    public Usuario? Usuario { get; set; }

    public string Accion { get; set; } = string.Empty;
    public string Entidad { get; set; } = string.Empty;
    public int? EntidadId { get; set; }
    public DateTime Fecha { get; set; }
    public string? Detalle { get; set; }
}