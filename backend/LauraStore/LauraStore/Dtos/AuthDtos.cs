namespace LauraStore.Dtos;

public record LoginRequest(string Usuario, string Password);

public record LoginResponse(string Token, DateTime Expira, string Nombre, List<string> Roles);