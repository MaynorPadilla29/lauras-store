using System.Security.Claims;
using LauraStore.Data;
using LauraStore.Dtos;
using LauraStore.Models;
using LauraStore.Models.Enums;
using LauraStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LauraStore.Controllers;

[ApiController]
[Route("api/gastos")]
[Authorize(Roles = "Administrador")]
public class GastosController(AppDbContext db, IFotoStorage fotos) : ControllerBase
{
    private int UsuarioActualId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<ListaGastosDto>> Listar(
        [FromQuery] DateOnly? desde,
        [FromQuery] DateOnly? hasta,
        [FromQuery] CategoriaGasto? categoria,
        CancellationToken ct)
    {
        var hoy = HoraHonduras.Hoy();
        var d = desde ?? new DateOnly(hoy.Year, hoy.Month, 1);
        var h = hasta ?? hoy;

        if (d > h)
            return BadRequest(new { error = "La fecha inicial no puede ser mayor que la final." });

        var consulta = db.Gastos.AsNoTracking()
            .Where(g => g.Fecha >= d && g.Fecha <= h);

        if (categoria is not null)
            consulta = consulta.Where(g => g.Categoria == categoria);

        var gastos = await consulta
            .OrderByDescending(g => g.Fecha)
            .ThenByDescending(g => g.Id)
            .Select(g => new GastoDto(
                g.Id, g.Fecha, g.Categoria, g.Monto, g.Descripcion,
                g.NumeroFactura, g.Rtn, g.FotoUrl, g.Estado,
                g.CreadoPor.Nombre, g.CreadoEn,
                g.Fardo != null ? g.Fardo.Id : (int?)null))
            .ToListAsync(ct);

        var total = gastos
            .Where(g => g.Estado == EstadoGasto.Activo)
            .Sum(g => g.Monto);

        return new ListaGastosDto(d, h, total, gastos);
    }

    [HttpPost]
    public async Task<IActionResult> Crear(CrearGastoRequest req, CancellationToken ct)
    {
        if (req.Categoria == CategoriaGasto.Fardo)
            return BadRequest(new { error = "Los gastos de fardos se registran desde Fardos." });

        var monto = decimal.Round(req.Monto, 2);
        var descripcion = ValidacionGasto.Texto(req.Descripcion);
        var factura = ValidacionGasto.Texto(req.NumeroFactura);
        var rtn = ValidacionGasto.Texto(req.Rtn);

        var error = ValidacionGasto.Validar(req.Fecha, monto, descripcion, factura, rtn);
        if (error is not null)
            return BadRequest(new { error });

        var gasto = new Gasto
        {
            Fecha = req.Fecha,
            Categoria = req.Categoria,
            Monto = monto,
            Descripcion = descripcion,
            NumeroFactura = factura,
            Rtn = rtn,
            Estado = EstadoGasto.Activo,
            CreadoPorId = UsuarioActualId(),
            CreadoEn = DateTime.UtcNow
        };

        db.Gastos.Add(gasto);
        await db.SaveChangesAsync(ct);

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = UsuarioActualId(),
            Accion = "CrearGasto",
            Entidad = "Gasto",
            EntidadId = gasto.Id,
            Fecha = DateTime.UtcNow,
            Detalle = $"{gasto.Categoria}; L{monto:N2}; factura {factura ?? "-"}"
        });
        await db.SaveChangesAsync(ct);

        return Created($"/api/gastos/{gasto.Id}", new { id = gasto.Id });
    }

    [HttpPut("{id:int}/foto")]
    public async Task<IActionResult> SubirFoto(
        int id, [FromForm] SubirFotoRequest req, CancellationToken ct)
    {
        var gasto = await db.Gastos.FirstOrDefaultAsync(g => g.Id == id, ct);
        if (gasto is null)
            return NotFound(new { error = "Gasto no encontrado." });

        string url;
        try
        {
            url = await fotos.GuardarAsync(req.Foto, ct);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }

        var anterior = gasto.FotoUrl;
        gasto.FotoUrl = url;

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = UsuarioActualId(),
            Accion = "FotoGasto",
            Entidad = "Gasto",
            EntidadId = gasto.Id,
            Fecha = DateTime.UtcNow,
            Detalle = anterior is null ? "Foto agregada" : "Foto reemplazada"
        });

        await db.SaveChangesAsync(ct);

        if (anterior is not null)
            fotos.Eliminar(anterior);

        return Ok(new { fotoUrl = url });
    }

    [HttpPost("{id:int}/anular")]
    public async Task<IActionResult> Anular(
        int id, AnularGastoRequest req, CancellationToken ct)
    {
        var motivo = (req.Motivo ?? "").Trim();
        if (motivo.Length < 3 || motivo.Length > 200)
            return BadRequest(new { error = "El motivo debe tener entre 3 y 200 caracteres." });

        var gasto = await db.Gastos.FirstOrDefaultAsync(g => g.Id == id, ct);
        if (gasto is null)
            return NotFound(new { error = "Gasto no encontrado." });

        if (gasto.Estado == EstadoGasto.Anulado)
            return Conflict(new { error = "El gasto ya está anulado." });

        gasto.Estado = EstadoGasto.Anulado;

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = UsuarioActualId(),
            Accion = "AnularGasto",
            Entidad = "Gasto",
            EntidadId = gasto.Id,
            Fecha = DateTime.UtcNow,
            Detalle = $"{gasto.Categoria}; L{gasto.Monto:N2}; motivo: {motivo}"
        });

        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}