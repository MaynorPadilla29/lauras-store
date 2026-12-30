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
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest req)
    {
        var usuario = await db.Usuarios
    .FirstOrDefaultAsync(u => u.NombreUsuario == req.Usuario && u.Activo);

        if (usuario is null)
            return Unauthorized(new { mensaje = "Usuario o contraseña incorrectos." });

        var resultado = new PasswordHasher<Usuario>()
            .VerifyHashedPassword(usuario, usuario.PasswordHash, req.Password);

        if (resultado == PasswordVerificationResult.Failed)
            return Unauthorized(new { mensaje = "Usuario o contraseña incorrectos." });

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
}