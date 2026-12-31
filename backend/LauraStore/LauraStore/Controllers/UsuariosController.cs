using System.Security.Claims;
using System.Text.RegularExpressions;
using LauraStore.Data;
using LauraStore.Dtos;
using LauraStore.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LauraStore.Controllers;

[ApiController]
[Route("api/usuarios")]
[Authorize(Roles = "Administrador")]
public class UsuariosController(AppDbContext db) : ControllerBase
{
    private static readonly Dictionary<string, int> RolesValidos = new()
    {
        ["Administrador"] = 1,
        ["Cajera"] = 2,
        ["Publicador"] = 3,
    };

    private static readonly Regex PatronUsuario = new("^[a-zA-Z0-9._-]{3,50}$");

    private int UsuarioActualId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static List<string>? NormalizarRoles(List<string>? pedidos)
    {
        var lista = (pedidos ?? [])
            .Select(r => r?.Trim() ?? "")
            .Distinct()
            .ToList();

        if (lista.Count == 0 || lista.Any(r => !RolesValidos.ContainsKey(r)))
            return null;

        return lista;
    }

    [HttpGet]
    public async Task<List<UsuarioDto>> Listar()
    {
        return await db.Usuarios
            .OrderByDescending(u => u.Activo)
            .ThenBy(u => u.Nombre)
            .Select(u => new UsuarioDto(
                u.Id,
                u.Nombre,
                u.NombreUsuario,
                u.Activo,
                u.UltimoAcceso,
                u.CreadoEn,
                u.UsuarioRoles.Select(ur => ur.Rol.Nombre).ToList()))
            .ToListAsync();
    }

    [HttpPost]
    public async Task<IActionResult> Crear(CrearUsuarioRequest req)
    {
        var nombre = (req.Nombre ?? "").Trim();
        var nombreUsuario = (req.NombreUsuario ?? "").Trim();
        var password = req.Password ?? "";
        var roles = NormalizarRoles(req.Roles);

        if (nombre.Length is 0 or > 100)
            return BadRequest(new { error = "El nombre es obligatorio (máximo 100 caracteres)." });

        if (!PatronUsuario.IsMatch(nombreUsuario))
            return BadRequest(new
            {
                error = "El usuario debe tener de 3 a 50 caracteres: letras, números, punto, guion o guion bajo."
            });

        if (password.Length < 8)
            return BadRequest(new { error = "La contraseña debe tener al menos 8 caracteres." });

        if (roles is null)
            return BadRequest(new { error = "Elige al menos un rol válido." });

        if (await db.Usuarios.AnyAsync(u => u.NombreUsuario == nombreUsuario))
            return Conflict(new { error = "Ese nombre de usuario ya existe." });

        var usuario = new Usuario
        {
            Nombre = nombre,
            NombreUsuario = nombreUsuario,
            Activo = true,
            CreadoEn = DateTime.UtcNow,
        };
        usuario.PasswordHash = new PasswordHasher<Usuario>().HashPassword(usuario, password);
        usuario.UsuarioRoles = roles
            .Select(r => new UsuarioRol { RolId = RolesValidos[r] })
            .ToList();

        db.Usuarios.Add(usuario);
        await db.SaveChangesAsync();

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = UsuarioActualId(),
            Accion = "CrearUsuario",
            Entidad = "Usuario",
            EntidadId = usuario.Id,
            Fecha = DateTime.UtcNow,
            Detalle = $"Usuario {nombreUsuario}; roles: {string.Join(", ", roles)}"
        });
        await db.SaveChangesAsync();

        return Ok(new UsuarioDto(
            usuario.Id, usuario.Nombre, usuario.NombreUsuario, usuario.Activo,
            usuario.UltimoAcceso, usuario.CreadoEn, roles));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Actualizar(int id, ActualizarUsuarioRequest req)
    {
        var usuario = await db.Usuarios
            .Include(u => u.UsuarioRoles)
            .ThenInclude(ur => ur.Rol)
            .FirstOrDefaultAsync(u => u.Id == id);

        if (usuario is null)
            return NotFound(new { error = "Usuario no encontrado." });

        var nombre = (req.Nombre ?? "").Trim();
        var roles = NormalizarRoles(req.Roles);

        if (nombre.Length is 0 or > 100)
            return BadRequest(new { error = "El nombre es obligatorio (máximo 100 caracteres)." });

        if (roles is null)
            return BadRequest(new { error = "Elige al menos un rol válido." });

        if (id == UsuarioActualId())
        {
            if (!req.Activo)
                return BadRequest(new { error = "No puedes desactivar tu propio usuario." });

            if (!roles.Contains("Administrador"))
                return BadRequest(new { error = "No puedes quitarte el rol de Administrador." });
        }

        var rolesAntes = usuario.UsuarioRoles.Select(ur => ur.Rol.Nombre).ToList();
        var activoAntes = usuario.Activo;

        usuario.Nombre = nombre;
        usuario.Activo = req.Activo;

        usuario.UsuarioRoles.RemoveAll(ur => !roles.Contains(ur.Rol.Nombre));
        foreach (var r in roles.Where(r => !rolesAntes.Contains(r)))
        {
            usuario.UsuarioRoles.Add(new UsuarioRol { UsuarioId = usuario.Id, RolId = RolesValidos[r] });
        }

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = UsuarioActualId(),
            Accion = "ActualizarUsuario",
            Entidad = "Usuario",
            EntidadId = usuario.Id,
            Fecha = DateTime.UtcNow,
            Detalle = $"Usuario {usuario.NombreUsuario}; roles: {string.Join(", ", rolesAntes)} -> " +
                      $"{string.Join(", ", roles)}; activo: {activoAntes} -> {req.Activo}"
        });

        await db.SaveChangesAsync();

        return Ok(new UsuarioDto(
            usuario.Id, usuario.Nombre, usuario.NombreUsuario, usuario.Activo,
            usuario.UltimoAcceso, usuario.CreadoEn, roles));
    }

    [HttpPost("{id:int}/password")]
    public async Task<IActionResult> RestablecerPassword(int id, RestablecerPasswordRequest req)
    {
        var usuario = await db.Usuarios.FirstOrDefaultAsync(u => u.Id == id);
        if (usuario is null)
            return NotFound(new { error = "Usuario no encontrado." });

        var nueva = req.NuevaPassword ?? "";
        if (nueva.Length < 8)
            return BadRequest(new { error = "La contraseña debe tener al menos 8 caracteres." });

        usuario.PasswordHash = new PasswordHasher<Usuario>().HashPassword(usuario, nueva);

        db.Auditoria.Add(new RegistroAuditoria
        {
            UsuarioId = UsuarioActualId(),
            Accion = "RestablecerPassword",
            Entidad = "Usuario",
            EntidadId = usuario.Id,
            Fecha = DateTime.UtcNow,
            Detalle = $"Usuario {usuario.NombreUsuario}"
        });

        await db.SaveChangesAsync();
        return NoContent();
    }
}