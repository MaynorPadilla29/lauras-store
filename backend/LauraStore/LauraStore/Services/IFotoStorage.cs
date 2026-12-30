namespace LauraStore.Services;

public interface IFotoStorage
{
    Task<string> GuardarAsync(IFormFile archivo, CancellationToken ct = default);
    void Eliminar(string url);
}