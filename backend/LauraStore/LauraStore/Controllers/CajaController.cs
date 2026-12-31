using LauraStore.Data;
using LauraStore.Dtos;
using LauraStore.Models.Enums;
using LauraStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LauraStore.Controllers;

[ApiController]
[Route("api/caja")]
[Authorize(Roles = "Administrador,Cajera")]
public class CajaController(CajaService cajaService, AppDbContext db) : ControllerBase
{
    [HttpGet("hoy")]
    public async Task<ActionResult<CajaHoyDto>> Hoy(CancellationToken ct)
    {
        var caja = await cajaService.ObtenerOAbrirHoyAsync(ct);

        var total = await db.Ventas
            .Where(v => v.CierreCajaId == caja.Id && v.Estado == EstadoVenta.Emitida)
            .SumAsync(v => (decimal?)v.Total, ct) ?? 0m;

        return new CajaHoyDto(caja.Id, caja.Fecha, caja.MontoApertura,
                              caja.Estado.ToString(), total);
    }
}