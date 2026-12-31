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
[Route("api/caja")]
[Authorize(Roles = "Administrador,Cajera")]
public class CajaController(CajaService cajaService, AppDbContext db) : ControllerBase
{
    [HttpGet("hoy")]
    public async Task<ActionResult<CajaHoyDto>> Hoy(CancellationToken ct)
    {
        var caja = await cajaService.ObtenerOAbrirHoyAsync(ct);
        return await ArmarResumenAsync(caja, ct);
    }

    [HttpPut("apertura")]
    public async Task<ActionResult<CajaHoyDto>> CambiarApertura(
        AperturaRequest req, CancellationToken ct)
    {
        var monto = decimal.Round(req.MontoApertura, 2);
        if (monto < 0 || monto > 100_000m)
            return BadRequest(new { error = "La apertura debe estar entre 0 y L100,000." });

        var caja = await cajaService.ObtenerOAbrirHoyAsync(ct);
        if (caja.Estado == EstadoCierre.Cerrado)
            return Conflict(new { error = "La caja de hoy está cerrada." });
        if (await db.Ventas.AnyAsync(v => v.CierreCajaId == caja.Id, ct))
            return Conflict(new { error = "Ya hay ventas; la apertura no se puede cambiar." });

        var anterior = caja.MontoApertura;
        caja.MontoApertura = monto;

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = UsuarioActualId(),
            Accion = "CambiarApertura",
            Entidad = "CierreCaja",
            EntidadId = caja.Id,
            Fecha = DateTime.UtcNow,
            Detalle = $"Apertura de L{anterior:N2} a L{monto:N2}"
        });

        await db.SaveChangesAsync(ct);
        return await ArmarResumenAsync(caja, ct);
    }

    [HttpPost("cerrar")]
    public async Task<ActionResult<CajaHoyDto>> Cerrar(
        CerrarCajaRequest req, CancellationToken ct)
    {
        var contado = decimal.Round(req.EfectivoContado, 2);
        if (contado < 0 || contado > 9_999_999m)
            return BadRequest(new { error = "El efectivo contado no es válido." });

        var caja = await cajaService.ObtenerOAbrirHoyAsync(ct);
        if (caja.Estado == EstadoCierre.Cerrado)
            return Conflict(new { error = "La caja de hoy ya está cerrada." });

        var resumen = await ArmarResumenAsync(caja, ct);
        var ahora = DateTime.UtcNow;
        var usuarioId = UsuarioActualId();

        caja.EfectivoContado = contado;
        caja.Estado = EstadoCierre.Cerrado;
        caja.CerradoPorId = usuarioId;
        caja.CerradoEn = ahora;

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = usuarioId,
            Accion = "CerrarCaja",
            Entidad = "CierreCaja",
            EntidadId = caja.Id,
            Fecha = ahora,
            Detalle = $"Esperado L{resumen.EfectivoEsperado:N2}; contado L{contado:N2}; " +
                      $"diferencia L{contado - resumen.EfectivoEsperado:N2}"
        });

        await db.SaveChangesAsync(ct);
        return await ArmarResumenAsync(caja, ct);
    }

    [HttpPost("reabrir")]
    [Authorize(Roles = "Administrador")]
    public async Task<ActionResult<CajaHoyDto>> Reabrir(
        ReabrirCajaRequest req, CancellationToken ct)
    {
        var motivo = req.Motivo?.Trim();
        if (string.IsNullOrWhiteSpace(motivo) || motivo.Length < 3 || motivo.Length > 200)
            return BadRequest(new { error = "El motivo es obligatorio (entre 3 y 200 caracteres)." });

        var fecha = req.Fecha ?? HoraHonduras.Hoy();
        var caja = await db.CierresCaja.FirstOrDefaultAsync(c => c.Fecha == fecha, ct);
        if (caja is null)
            return NotFound(new { error = "No existe caja para esa fecha." });
        if (caja.Estado == EstadoCierre.Abierto)
            return Conflict(new { error = "La caja ya está abierta." });

        var contadoAnterior = caja.EfectivoContado;

        caja.Estado = EstadoCierre.Abierto;
        caja.EfectivoContado = null;
        caja.CerradoPorId = null;
        caja.CerradoEn = null;

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = UsuarioActualId(),
            Accion = "ReabrirCaja",
            Entidad = "CierreCaja",
            EntidadId = caja.Id,
            Fecha = DateTime.UtcNow,
            Detalle = $"Motivo: {motivo}; contado anterior L{contadoAnterior:N2}"
        });

        await db.SaveChangesAsync(ct);
        return await ArmarResumenAsync(caja, ct);
    }

    [HttpGet("pendientes")]
    public async Task<ActionResult<List<CajaHoyDto>>> Pendientes(CancellationToken ct)
    {
        var hoy = HoraHonduras.Hoy();

        var cajas = await db.CierresCaja
            .Where(c => c.Estado == EstadoCierre.Abierto && c.Fecha < hoy)
            .OrderBy(c => c.Fecha)
            .ToListAsync(ct);

        var lista = new List<CajaHoyDto>();
        foreach (var caja in cajas)
            lista.Add(await ArmarResumenAsync(caja, ct));

        return lista;
    }

    [HttpPost("cerrar-pendiente")]
    [Authorize(Roles = "Administrador")]
    public async Task<ActionResult<CajaHoyDto>> CerrarPendiente(
        CerrarCajaPendienteRequest req, CancellationToken ct)
    {
        var contado = decimal.Round(req.EfectivoContado, 2);
        if (contado < 0 || contado > 9_999_999m)
            return BadRequest(new { error = "El efectivo contado no es válido." });

        if (req.Fecha >= HoraHonduras.Hoy())
            return BadRequest(new { error = "Para la caja de hoy usa el cierre normal." });

        var caja = await db.CierresCaja.FirstOrDefaultAsync(c => c.Fecha == req.Fecha, ct);
        if (caja is null)
            return NotFound(new { error = "No existe caja para esa fecha." });
        if (caja.Estado == EstadoCierre.Cerrado)
            return Conflict(new { error = "Esa caja ya está cerrada." });

        var resumen = await ArmarResumenAsync(caja, ct);
        var ahora = DateTime.UtcNow;
        var usuarioId = UsuarioActualId();

        caja.EfectivoContado = contado;
        caja.Estado = EstadoCierre.Cerrado;
        caja.CerradoPorId = usuarioId;
        caja.CerradoEn = ahora;

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = usuarioId,
            Accion = "CerrarCajaTardia",
            Entidad = "CierreCaja",
            EntidadId = caja.Id,
            Fecha = ahora,
            Detalle = $"Caja del {caja.Fecha:dd/MM/yyyy}; esperado L{resumen.EfectivoEsperado:N2}; " +
                      $"contado L{contado:N2}; diferencia L{contado - resumen.EfectivoEsperado:N2}"
        });

        await db.SaveChangesAsync(ct);
        return await ArmarResumenAsync(caja, ct);
    }

    private int UsuarioActualId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private async Task<CajaHoyDto> ArmarResumenAsync(CierreCaja caja, CancellationToken ct)
    {
        var ventas = await db.Ventas
            .AsNoTracking()
            .Where(v => v.CierreCajaId == caja.Id)
            .Select(v => new { v.Estado, v.Total, v.MontoEfectivo, v.MontoPos })
            .ToListAsync(ct);

        var emitidas = ventas.Where(v => v.Estado == EstadoVenta.Emitida).ToList();
        var totalEfectivo = emitidas.Sum(v => v.MontoEfectivo);
        var totalPos = emitidas.Sum(v => v.MontoPos);
        var esperado = caja.MontoApertura + totalEfectivo;
        decimal? diferencia = caja.EfectivoContado is null
            ? null
            : caja.EfectivoContado - esperado;

        return new CajaHoyDto(
            caja.Id, caja.Fecha, caja.MontoApertura, caja.Estado.ToString(),
            emitidas.Count, ventas.Count - emitidas.Count,
            emitidas.Sum(v => v.Total), totalEfectivo, totalPos,
            esperado, caja.EfectivoContado, diferencia, caja.CerradoEn);
    }
}