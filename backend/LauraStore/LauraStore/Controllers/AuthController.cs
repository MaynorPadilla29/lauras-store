using LauraStore.Data;
using LauraStore.Dtos;
using LauraStore.Models;
using LauraStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace LauraStore.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AppDbContext db, JwtTokenService tokens) : ControllerBase
{
    private static string Recortar(string? texto)
    {
        var t = (texto ?? "").Trim();
        return t.Length > 50 ? t[..50] : t;
    }

    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest req)
    {
        var hasher = new PasswordHasher<Usuario>();

        var usuario = await db.Usuarios
            .FirstOrDefaultAsync(u => u.NombreUsuario == req.Usuario && u.Activo);

        if (usuario is null ||
            hasher.VerifyHashedPassword(usuario, usuario.PasswordHash, req.Password ?? "")
                == PasswordVerificationResult.Failed)
        {
            db.Auditoria.Add(new RegistroAuditoria
            {
                UsuarioId = usuario?.Id,
                Accion = "LoginFallido",
                Entidad = "Usuario",
                EntidadId = usuario?.Id,
                Fecha = DateTime.UtcNow,
                Detalle = $"Usuario intentado: {Recortar(req.Usuario)}"
            });
            await db.SaveChangesAsync();

            return Unauthorized(new { mensaje = "Usuario o contraseña incorrectos." });
        }

        usuario.UltimoAcceso = DateTime.UtcNow;
        await db.SaveChangesAsync();

        var roles = await db.UsuarioRoles
            .Where(ur => ur.UsuarioId == usuario.Id)
            .Select(ur => ur.Rol.Nombre)
            .ToListAsync();

        var (token, expira) = tokens.Crear(usuario, roles);
        return new LoginResponse(token, expira, usuario.Nombre, roles);
    }

    [Authorize]
    [HttpGet("me")]
    public IActionResult Me() => Ok(new
    {
        id = User.FindFirstValue(ClaimTypes.NameIdentifier),
        usuario = User.Identity?.Name,
        roles = User.FindAll(ClaimTypes.Role).Select(c => c.Value)
    });

    [Authorize]
    [HttpPost("cambiar-password")]
    public async Task<IActionResult> CambiarPassword(CambiarPasswordRequest req)
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var usuario = await db.Usuarios.FirstOrDefaultAsync(u => u.Id == id && u.Activo);
        if (usuario is null)
            return Unauthorized();

        var hasher = new PasswordHasher<Usuario>();

        if (hasher.VerifyHashedPassword(usuario, usuario.PasswordHash, req.PasswordActual ?? "")
            == PasswordVerificationResult.Failed)
            return BadRequest(new { error = "La contraseña actual no es correcta." });

        var nueva = req.NuevaPassword ?? "";
        if (nueva.Length < 8)
            return BadRequest(new { error = "La nueva contraseña debe tener al menos 8 caracteres." });

        if (nueva == req.PasswordActual)
            return BadRequest(new { error = "La nueva contraseña debe ser distinta a la actual." });

        usuario.PasswordHash = hasher.HashPassword(usuario, nueva);

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = usuario.Id,
            Accion = "CambiarPassword",
            Entidad = "Usuario",
            EntidadId = usuario.Id,
            Fecha = DateTime.UtcNow,
            Detalle = $"Usuario {usuario.NombreUsuario}"
        });

        await db.SaveChangesAsync();
        return NoContent();
    }
}