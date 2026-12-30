namespace LauraStore.Services;

public class LocalFotoStorage(IWebHostEnvironment env) : IFotoStorage
{
    private static readonly string[] Extensiones = [".jpg", ".jpeg", ".png", ".webp"];
    private const long MaxBytes = 5 * 1024 * 1024;

    private string Carpeta => Path.Combine(env.ContentRootPath, "wwwroot", "fotos");

    public async Task<string> GuardarAsync(IFormFile archivo, CancellationToken ct = default)
    {
        if (archivo.Length == 0 || archivo.Length > MaxBytes)
            throw new InvalidOperationException("La foto debe pesar entre 1 byte y 5 MB.");

        var extension = Path.GetExtension(archivo.FileName).ToLowerInvariant();
        if (!Extensiones.Contains(extension))
            throw new InvalidOperationException("Formato no permitido. Usa JPG, PNG o WEBP.");

        Directory.CreateDirectory(Carpeta);

        var nombre = $"{Guid.NewGuid():N}{extension}";
        await using var stream = File.Create(Path.Combine(Carpeta, nombre));
        await archivo.CopyToAsync(stream, ct);

        return $"/fotos/{nombre}";
    }

    public void Eliminar(string url)
    {
        var ruta = Path.Combine(Carpeta, Path.GetFileName(url));
        if (File.Exists(ruta)) File.Delete(ruta);
    }
}