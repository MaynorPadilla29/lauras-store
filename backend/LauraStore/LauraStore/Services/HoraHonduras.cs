namespace LauraStore.Services;

public static class HoraHonduras
{
    private static readonly TimeSpan Desfase = TimeSpan.FromHours(-6);

    public static DateTime Ahora() => DateTime.UtcNow + Desfase;

    public static DateOnly Hoy() => DateOnly.FromDateTime(Ahora());
}