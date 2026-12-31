using System.Text.RegularExpressions;

namespace LauraStore.Services;

public static class ValidacionGasto
{
    public const decimal MontoMaximo = 1_000_000m;

    private static readonly Regex PatronRtn = new("^[0-9-]{1,20}$");

    public static string? Texto(string? valor)
    {
        var t = valor?.Trim();
        return string.IsNullOrEmpty(t) ? null : t;
    }

    public static string? Validar(
        DateOnly fecha, decimal monto, string? descripcion, string? factura, string? rtn)
    {
        if (fecha == default || fecha > HoraHonduras.Hoy())
            return "La fecha no puede estar vacía ni ser futura.";

        if (monto <= 0 || monto > MontoMaximo)
            return $"El monto debe estar entre 0.01 y L{MontoMaximo:N0}.";

        if (descripcion is { Length: > 200 })
            return "La descripción admite máximo 200 caracteres.";

        if (factura is { Length: > 30 })
            return "El número de factura admite máximo 30 caracteres.";

        if (rtn is not null && !PatronRtn.IsMatch(rtn))
            return "El RTN solo admite números y guiones (máximo 20).";

        return null;
    }
}