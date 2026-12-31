using System.Globalization;
using LauraStore.Data;
using LauraStore.Dtos;
using LauraStore.Models.Enums;
using LauraStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LauraStore.Controllers;

[ApiController]
[Route("api/reportes")]
[Authorize(Roles = "Administrador")]
public class ReportesController(AppDbContext db) : ControllerBase
{
    private const string ErrorMes = "El mes debe tener el formato AAAA-MM, por ejemplo 2026-12.";

    private static bool TryRango(string? mes, out DateOnly inicio, out DateOnly fin)
    {
        if (string.IsNullOrWhiteSpace(mes))
        {
            var hoy = HoraHonduras.Hoy();
            inicio = new DateOnly(hoy.Year, hoy.Month, 1);
        }
        else if (!DateOnly.TryParseExact(mes.Trim() + "-01", "yyyy-MM-dd",
                     CultureInfo.InvariantCulture, DateTimeStyles.None, out inicio))
        {
            fin = default;
            return false;
        }

        fin = inicio.AddMonths(1);
        return true;
    }

    private static DateTime ALaUtc(DateOnly fechaLocal) =>
        fechaLocal.ToDateTime(TimeOnly.MinValue).AddHours(6);

    private async Task<Dictionary<int, string>> NombresAsync(
        IEnumerable<int> ids, CancellationToken ct)
    {
        var lista = ids.Distinct().ToList();
        return await db.Usuarios.AsNoTracking()
            .Where(u => lista.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.Nombre, ct);
    }

    [HttpGet("historial-cajas")]
    public async Task<ActionResult<HistorialCajasDto>> HistorialCajas(
        [FromQuery] string? mes, CancellationToken ct)
    {
        if (!TryRango(mes, out var inicio, out var fin))
            return BadRequest(new { error = ErrorMes });

        var cajas = await db.CierresCaja.AsNoTracking()
            .Where(c => c.Fecha >= inicio && c.Fecha < fin)
            .OrderBy(c => c.Fecha)
            .Select(c => new
            {
                c.Id,
                c.Fecha,
                c.MontoApertura,
                c.EfectivoContado,
                c.Estado,
                c.CerradoPorId,
                c.CerradoEn
            })
            .ToListAsync(ct);

        var cobrado = await db.Ventas.AsNoTracking()
            .Where(v => v.FechaLocal >= inicio && v.FechaLocal < fin
                        && v.Estado == EstadoVenta.Emitida)
            .GroupBy(v => v.CierreCajaId)
            .Select(g => new
            {
                CajaId = g.Key,
                Efectivo = g.Sum(v => v.MontoEfectivo),
                Pos = g.Sum(v => v.MontoPos),
                Cantidad = g.Count()
            })
            .ToDictionaryAsync(x => x.CajaId, ct);

        var nombres = await NombresAsync(
            cajas.Where(c => c.CerradoPorId != null).Select(c => c.CerradoPorId!.Value), ct);

        var items = cajas.Select(c =>
        {
            cobrado.TryGetValue(c.Id, out var v);
            var efectivo = v?.Efectivo ?? 0m;
            var esperado = c.MontoApertura + efectivo;
            decimal? diferencia = c.EfectivoContado is null ? null : c.EfectivoContado - esperado;

            return new CajaDiaDto(
                c.Fecha,
                v?.Cantidad ?? 0,
                c.MontoApertura,
                efectivo,
                v?.Pos ?? 0m,
                esperado,
                c.EfectivoContado,
                diferencia,
                c.Estado.ToString(),
                c.CerradoPorId is null ? null : nombres.GetValueOrDefault(c.CerradoPorId.Value),
                c.CerradoEn);
        }).ToList();

        return new HistorialCajasDto(
            inicio.ToString("yyyy-MM"),
            items.Count,
            items.Count(i => i.Estado != "Cerrado"),
            items.Where(i => i.Diferencia > 0).Sum(i => i.Diferencia!.Value),
            items.Where(i => i.Diferencia < 0).Sum(i => -i.Diferencia!.Value),
            items);
    }

    [HttpGet("ventas-mes")]
    public async Task<ActionResult<VentasMesDto>> VentasMes(
        [FromQuery] string? mes, CancellationToken ct)
    {
        if (!TryRango(mes, out var inicio, out var fin))
            return BadRequest(new { error = ErrorMes });

        var ventas = await db.Ventas.AsNoTracking()
            .Where(v => v.FechaLocal >= inicio && v.FechaLocal < fin)
            .OrderBy(v => v.FechaHora)
            .Select(v => new
            {
                v.Id,
                v.NumeroTicket,
                v.FechaHora,
                v.UsuarioId,
                v.MetodoPago,
                v.Total,
                v.MontoEfectivo,
                v.MontoPos,
                v.Estado
            })
            .ToListAsync(ct);

        var nombres = await NombresAsync(ventas.Select(v => v.UsuarioId), ct);

        var filas = ventas.Select(v => new VentaMesFilaDto(
            v.Id, v.NumeroTicket, v.FechaHora,
            nombres.GetValueOrDefault(v.UsuarioId, "—"),
            v.MetodoPago, v.Total, v.MontoEfectivo, v.MontoPos, v.Estado)).ToList();

        var emitidas = filas.Where(f => f.Estado == EstadoVenta.Emitida).ToList();

        return new VentasMesDto(
            inicio.ToString("yyyy-MM"),
            emitidas.Count,
            filas.Count - emitidas.Count,
            emitidas.Sum(f => f.Total),
            emitidas.Sum(f => f.MontoEfectivo),
            emitidas.Sum(f => f.MontoPos),
            filas);
    }

    [HttpGet("resumen-ventas")]
    public async Task<ActionResult<ResumenVentasDto>> ResumenVentas(
        [FromQuery] string? mes, CancellationToken ct)
    {
        if (!TryRango(mes, out var inicio, out var fin))
            return BadRequest(new { error = ErrorMes });

        var porDia = await db.Ventas.AsNoTracking()
            .Where(v => v.FechaLocal >= inicio && v.FechaLocal < fin
                        && v.Estado == EstadoVenta.Emitida)
            .GroupBy(v => v.FechaLocal)
            .Select(g => new
            {
                Fecha = g.Key,
                Efectivo = g.Sum(v => v.MontoEfectivo),
                Pos = g.Sum(v => v.MontoPos),
                Cantidad = g.Count()
            })
            .ToDictionaryAsync(x => x.Fecha, ct);

        var anuladas = await db.Ventas.AsNoTracking()
            .CountAsync(v => v.FechaLocal >= inicio && v.FechaLocal < fin
                             && v.Estado == EstadoVenta.Anulada, ct);

        var hoy = HoraHonduras.Hoy();
        var ultimo = fin.AddDays(-1);
        if (hoy >= inicio && hoy < ultimo) ultimo = hoy;

        var dias = new List<DiaVentasDto>();
        for (var d = inicio; d <= ultimo; d = d.AddDays(1))
        {
            porDia.TryGetValue(d, out var x);
            var efectivo = x?.Efectivo ?? 0m;
            var pos = x?.Pos ?? 0m;
            dias.Add(new DiaVentasDto(d, efectivo, pos, efectivo + pos, x?.Cantidad ?? 0));
        }

        var cantidad = dias.Sum(d => d.Cantidad);
        var total = dias.Sum(d => d.Total);

        return new ResumenVentasDto(
            inicio.ToString("yyyy-MM"),
            cantidad,
            anuladas,
            total,
            dias.Sum(d => d.Efectivo),
            dias.Sum(d => d.Pos),
            cantidad > 0 ? decimal.Round(total / cantidad, 2) : 0m,
            dias);
    }

    [HttpGet("gastos-categoria")]
    public async Task<ActionResult<GastosCategoriaDto>> GastosCategoria(
        [FromQuery] string? mes, CancellationToken ct)
    {
        if (!TryRango(mes, out var inicio, out var fin))
            return BadRequest(new { error = ErrorMes });

        var grupos = await db.Gastos.AsNoTracking()
            .Where(g => g.Fecha >= inicio && g.Fecha < fin && g.Estado == EstadoGasto.Activo)
            .GroupBy(g => g.Categoria)
            .Select(g => new
            {
                Categoria = g.Key,
                Total = g.Sum(x => x.Monto),
                Cantidad = g.Count()
            })
            .ToListAsync(ct);

        var totalGeneral = grupos.Sum(g => g.Total);

        var items = grupos
            .OrderByDescending(g => g.Total)
            .Select(g => new GastoCategoriaDto(
                g.Categoria,
                g.Total,
                g.Cantidad,
                totalGeneral > 0 ? decimal.Round(g.Total / totalGeneral * 100m, 1) : 0m))
            .ToList();

        return new GastosCategoriaDto(inicio.ToString("yyyy-MM"), totalGeneral, items);
    }

    [HttpGet("anulaciones")]
    public async Task<ActionResult<AnulacionesAuditoriaDto>> Anulaciones(
        [FromQuery] string? mes, CancellationToken ct)
    {
        if (!TryRango(mes, out var inicio, out var fin))
            return BadRequest(new { error = ErrorMes });

        var iniUtc = ALaUtc(inicio);
        var finUtc = ALaUtc(fin);

        var anuladas = await db.Ventas.AsNoTracking()
            .Where(v => v.Estado == EstadoVenta.Anulada
                        && v.AnuladaEn >= iniUtc && v.AnuladaEn < finUtc)
            .OrderBy(v => v.AnuladaEn)
            .Select(v => new
            {
                v.NumeroTicket,
                v.FechaHora,
                v.Total,
                v.MetodoPago,
                v.AnuladaPorId,
                v.AnuladaEn,
                v.MotivoAnulacion
            })
            .ToListAsync(ct);

        var acciones = await db.Auditoria.AsNoTracking()
            .Where(a => a.Fecha >= iniUtc && a.Fecha < finUtc && a.Accion != "AnularVenta")
            .OrderBy(a => a.Fecha)
            .Select(a => new { a.Fecha, a.UsuarioId, a.Accion, a.Entidad, a.Detalle })
            .ToListAsync(ct);

        var ids = anuladas.Where(a => a.AnuladaPorId != null).Select(a => a.AnuladaPorId!.Value)
            .Concat(acciones.Where(a => a.UsuarioId != null).Select(a => a.UsuarioId!.Value));
        var nombres = await NombresAsync(ids, ct);

        return new AnulacionesAuditoriaDto(
            inicio.ToString("yyyy-MM"),
            anuladas.Select(a => new VentaAnuladaDto(
                a.NumeroTicket, a.FechaHora, a.Total, a.MetodoPago,
                a.AnuladaPorId is null ? "—" : nombres.GetValueOrDefault(a.AnuladaPorId.Value, "—"),
                a.AnuladaEn, a.MotivoAnulacion)).ToList(),
            acciones.Select(a => new AccionAuditoriaDto(
                a.Fecha,
                a.UsuarioId is null ? "—" : nombres.GetValueOrDefault(a.UsuarioId.Value, "—"),
                a.Accion, a.Entidad, a.Detalle)).ToList());
    }
}