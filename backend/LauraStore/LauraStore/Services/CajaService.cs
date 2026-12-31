using LauraStore.Data;
using LauraStore.Models;
using LauraStore.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace LauraStore.Services;

public class CajaService(AppDbContext db)
{
    public async Task<CierreCaja> ObtenerOAbrirHoyAsync(CancellationToken ct = default)
    {
        var hoy = HoraHonduras.Hoy();

        var caja = await db.CierresCaja.FirstOrDefaultAsync(c => c.Fecha == hoy, ct);
        if (caja is not null) return caja;

        caja = new CierreCaja
        {
            Fecha = hoy,
            MontoApertura = 0m,
            Estado = EstadoCierre.Abierto
        };
        db.CierresCaja.Add(caja);

        try
        {
            await db.SaveChangesAsync(ct);
            return caja;
        }
        catch (DbUpdateException)
        {
            db.Entry(caja).State = EntityState.Detached;
            return await db.CierresCaja.FirstAsync(c => c.Fecha == hoy, ct);
        }
    }
}