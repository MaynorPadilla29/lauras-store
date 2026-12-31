namespace LauraStore.Dtos;

public record UsuarioDto(
    int Id,
    string Nombre,
    string NombreUsuario,
    bool Activo,
    DateTime? UltimoAcceso,
    DateTime CreadoEn,
    List<string> Roles);

public record CrearUsuarioRequest(
    string Nombre,
    string NombreUsuario,
    string Password,
    List<string> Roles);

public record ActualizarUsuarioRequest(
    string Nombre,
    bool Activo,
    List<string> Roles);

public record RestablecerPasswordRequest(string NuevaPassword);

public record CambiarPasswordRequest(string PasswordActual, string NuevaPassword);