using System.Security.Claims;
using LauraStore.Data;
using LauraStore.Dtos;
using LauraStore.Models;
using LauraStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LauraStore.Controllers;

[ApiController]
[Route("api/vitrina")]
public class VitrinaController(AppDbContext db, IFotoStorage fotos) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<SeccionVitrinaDto>>> Obtener()
    {
        var secciones = await db.SeccionesVitrina
            .AsNoTracking().OrderBy(s => s.Orden).ToListAsync();

        var piezas = await db.PiezasVitrina
            .AsNoTracking().OrderByDescending(p => p.FechaPublicacion).ToListAsync();

        return secciones.Select(s => new SeccionVitrinaDto(
            s.Id,
            s.Nombre,
            piezas.Where(p => p.SeccionVitrinaId == s.Id)
                  .Select(p => new PiezaVitrinaDto(p.Id, p.FotoUrl, p.Nota, p.FechaPublicacion))
                  .ToList()))
            .ToList();
    }

    [HttpPost]
    [Authorize(Roles = "Publicador,Administrador")]
    public async Task<ActionResult<PiezaVitrinaDto>> Publicar(
        [FromForm] PublicarPiezaRequest req, CancellationToken ct)
    {
        if (!await db.SeccionesVitrina.AnyAsync(s => s.Id == req.SeccionId, ct))
            return BadRequest(new { mensaje = "La sección no existe." });

        if (req.Nota is { Length: > 200 })
            return BadRequest(new { mensaje = "La nota no puede pasar de 200 caracteres." });

        string url;
        try
        {
            url = await fotos.GuardarAsync(req.Foto, ct);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { mensaje = ex.Message });
        }

        var pieza = new PiezaVitrina
        {
            SeccionVitrinaId = req.SeccionId,
            FotoUrl = url,
            Nota = string.IsNullOrWhiteSpace(req.Nota) ? null : req.Nota.Trim(),
            FechaPublicacion = DateTime.UtcNow,
            PublicadoPorId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!)
        };

        try
        {
            db.PiezasVitrina.Add(pieza);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            fotos.Eliminar(url);
            throw;
        }

        return Ok(new PiezaVitrinaDto(pieza.Id, pieza.FotoUrl, pieza.Nota, pieza.FechaPublicacion));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Publicador,Administrador")]
    public async Task<IActionResult> Retirar(int id, CancellationToken ct)
    {
        var pieza = await db.PiezasVitrina.FindAsync([id], ct);
        if (pieza is null) return NotFound();

        db.PiezasVitrina.Remove(pieza);
        await db.SaveChangesAsync(ct);
        fotos.Eliminar(pieza.FotoUrl);

        return NoContent();
    }
}