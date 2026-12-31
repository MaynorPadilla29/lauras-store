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
[Route("api/ventas")]
[Authorize(Roles = "Administrador,Cajera")]
public class VentasController(AppDbContext db, CajaService cajaService) : ControllerBase
{
    private const decimal PrecioMaximo = 50_000m;
    private const decimal TotalMaximo = 999_999m;
    private const int MaxLineas = 50;
    private const int MaxCantidad = 999;

    [HttpPost]
    public async Task<ActionResult<VentaCreadaDto>> Crear(
        CrearVentaRequest req, CancellationToken ct)
    {
        if (req.Lineas is null || req.Lineas.Count == 0 || req.Lineas.Count > MaxLineas)
            return BadRequest(new { error = $"La venta debe tener entre 1 y {MaxLineas} líneas." });

        var preciosActivos = (await db.PreciosRapidos
            .Where(p => p.Activo)
            .Select(p => p.Monto)
            .ToListAsync(ct)).ToHashSet();

        var detalles = new List<DetalleVenta>();
        foreach (var l in req.Lineas)
        {
            var precio = decimal.Round(l.PrecioUnitario, 2);

            if (l.Cantidad < 1 || l.Cantidad > MaxCantidad)
                return BadRequest(new { error = $"La cantidad debe estar entre 1 y {MaxCantidad}." });
            if (precio <= 0 || precio > PrecioMaximo)
                return BadRequest(new { error = $"El precio debe ser mayor que 0 y no pasar de L{PrecioMaximo:N0}." });

            detalles.Add(new DetalleVenta
            {
                TipoArticulo = l.Tipo,
                Cantidad = l.Cantidad,
                PrecioUnitario = precio,
                Subtotal = l.Cantidad * precio,
                EsPrecioLibre = !preciosActivos.Contains(precio)
            });
        }

        var total = detalles.Sum(d => d.Subtotal);
        if (total > TotalMaximo)
            return BadRequest(new { error = $"El total no puede pasar de L{TotalMaximo:N0}." });

        decimal montoEfectivo, montoPos, recibido, cambio;
        switch (req.MetodoPago)
        {
            case MetodoPago.Efectivo:
                montoEfectivo = total;
                montoPos = 0m;
                recibido = decimal.Round(req.EfectivoRecibido, 2);
                if (recibido < montoEfectivo)
                    return BadRequest(new { error = "El efectivo recibido no cubre el total." });
                cambio = recibido - montoEfectivo;
                break;

            case MetodoPago.Pos:
                montoPos = total;
                montoEfectivo = 0m;
                recibido = 0m;
                cambio = 0m;
                break;

            case MetodoPago.Mixto:
                montoPos = decimal.Round(req.MontoPos, 2);
                if (montoPos <= 0 || montoPos >= total)
                    return BadRequest(new { error = "En pago mixto, el monto del POS debe ser mayor que 0 y menor que el total." });
                montoEfectivo = total - montoPos;
                recibido = decimal.Round(req.EfectivoRecibido, 2);
                if (recibido < montoEfectivo)
                    return BadRequest(new { error = "El efectivo recibido no cubre la parte en efectivo." });
                cambio = recibido - montoEfectivo;
                break;

            default:
                return BadRequest(new { error = "Forma de pago no válida." });
        }

        var caja = await cajaService.ObtenerOAbrirHoyAsync(ct);
        if (caja.Estado == EstadoCierre.Cerrado)
            return Conflict(new { error = "La caja de hoy está cerrada." });

        var usuarioId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var venta = new Venta
        {
            FechaHora = DateTime.UtcNow,
            FechaLocal = caja.Fecha,
            CierreCajaId = caja.Id,
            UsuarioId = usuarioId,
            Total = total,
            MetodoPago = req.MetodoPago,
            MontoEfectivo = montoEfectivo,
            MontoPos = montoPos,
            EfectivoRecibido = recibido,
            Cambio = cambio,
            Detalles = detalles
        };

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        db.Ventas.Add(venta);
        await db.SaveChangesAsync(ct);

        venta.NumeroTicket = GenerarTicket(detalles, caja.Fecha, venta.Id);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        var dto = new VentaCreadaDto(
            venta.Id, venta.NumeroTicket, venta.FechaHora, venta.Total,
            venta.MetodoPago, venta.MontoEfectivo, venta.MontoPos,
            venta.EfectivoRecibido, venta.Cambio,
            detalles.Select(d => new LineaVentaDto(
                d.TipoArticulo, d.Cantidad, d.PrecioUnitario,
                d.Subtotal, d.EsPrecioLibre)).ToList());

        return StatusCode(StatusCodes.Status201Created, dto);
    }

    [HttpGet("hoy")]
    public async Task<ActionResult<List<VentaResumenDto>>> Hoy(CancellationToken ct)
    {
        var hoy = HoraHonduras.Hoy();

        return await db.Ventas
            .AsNoTracking()
            .Where(v => v.FechaLocal == hoy)
            .OrderByDescending(v => v.Id)
            .Select(v => new VentaResumenDto(
                v.Id, v.NumeroTicket, v.FechaHora, v.Total, v.MetodoPago,
                v.MontoEfectivo, v.MontoPos, v.EfectivoRecibido, v.Cambio,
                v.Estado, v.MotivoAnulacion,
                v.Detalles.Select(d => new LineaVentaDto(
                    d.TipoArticulo, d.Cantidad, d.PrecioUnitario,
                    d.Subtotal, d.EsPrecioLibre)).ToList()))
            .ToListAsync(ct);
    }

    [HttpPost("{id:int}/anular")]
    public async Task<IActionResult> Anular(
        int id, AnularVentaRequest req, CancellationToken ct)
    {
        var motivo = req.Motivo?.Trim();
        if (string.IsNullOrWhiteSpace(motivo) || motivo.Length < 3 || motivo.Length > 200)
            return BadRequest(new { error = "El motivo es obligatorio (entre 3 y 200 caracteres)." });

        var venta = await db.Ventas
            .Include(v => v.CierreCaja)
            .FirstOrDefaultAsync(v => v.Id == id, ct);

        if (venta is null)
            return NotFound();
        if (venta.Estado == EstadoVenta.Anulada)
            return Conflict(new { error = "La venta ya está anulada." });
        if (venta.CierreCaja.Estado == EstadoCierre.Cerrado)
            return Conflict(new { error = "La caja de ese día está cerrada." });
        if (!User.IsInRole("Administrador") && venta.FechaLocal != HoraHonduras.Hoy())
            return StatusCode(StatusCodes.Status403Forbidden,
                new { error = "La cajera solo puede anular ventas de hoy." });

        var usuarioId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var ahora = DateTime.UtcNow;

        venta.Estado = EstadoVenta.Anulada;
        venta.AnuladaPorId = usuarioId;
        venta.AnuladaEn = ahora;
        venta.MotivoAnulacion = motivo;

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = usuarioId,
            Accion = "AnularVenta",
            Entidad = "Venta",
            EntidadId = venta.Id,
            Fecha = ahora,
            Detalle = $"Ticket {venta.NumeroTicket}; total L{venta.Total:N2}; motivo: {motivo}"
        });

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private static string GenerarTicket(List<DetalleVenta> detalles, DateOnly fecha, int id)
    {
        var hayPiezas = detalles.Any(d => d.TipoArticulo == TipoArticulo.Pieza);
        var hayAccesorios = detalles.Any(d => d.TipoArticulo == TipoArticulo.Accesorio);
        var prefijo = hayPiezas && hayAccesorios ? "TM" : hayAccesorios ? "TA" : "TP";
        return $"{prefijo}-{fecha:yyMM}-{id:D5}";
    }
}