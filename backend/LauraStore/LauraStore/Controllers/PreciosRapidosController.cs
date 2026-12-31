using LauraStore.Data;
using LauraStore.Dtos;
using LauraStore.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LauraStore.Controllers;

[ApiController]
[Route("api/precios-rapidos")]
[Authorize(Roles = "Administrador,Cajera")]
public class PreciosRapidosController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<PrecioRapidoDto>>> Listar(
        [FromQuery] bool todos = false, CancellationToken ct = default)
    {
        var consulta = db.PreciosRapidos.AsNoTracking();

        if (!(todos && User.IsInRole("Administrador")))
            consulta = consulta.Where(p => p.Activo);

        return await consulta
            .OrderBy(p => p.Monto)
            .Select(p => new PrecioRapidoDto(p.Id, p.Monto, p.Activo))
            .ToListAsync(ct);
    }

    [HttpPost]
    [Authorize(Roles = "Administrador")]
    public async Task<ActionResult<PrecioRapidoDto>> Crear(
        CrearPrecioRapidoRequest req, CancellationToken ct)
    {
        var monto = decimal.Round(req.Monto, 2);

        if (monto <= 0 || monto > 99999999m)
            return BadRequest(new { error = "El monto debe ser mayor que 0." });

        if (await db.PreciosRapidos.AnyAsync(p => p.Monto == monto, ct))
            return Conflict(new { error = "Ese precio ya existe." });

        var precio = new PrecioRapido { Monto = monto };
        db.PreciosRapidos.Add(precio);
        await db.SaveChangesAsync(ct);

        return Created($"/api/precios-rapidos/{precio.Id}",
            new PrecioRapidoDto(precio.Id, precio.Monto, precio.Activo));
    }

    [HttpPatch("{id:int}/activo")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CambiarActivo(
        int id, CambiarActivoRequest req, CancellationToken ct)
    {
        var precio = await db.PreciosRapidos.FindAsync([id], ct);
        if (precio is null) return NotFound();

        precio.Activo = req.Activo;
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}