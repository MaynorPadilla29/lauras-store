using LauraStore.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace LauraStore.Data;

public static class DbSeeder
{
    public static async Task SeedAdminAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();

        if (await db.Usuarios.AnyAsync()) return;

        var nombre = config["Seed:AdminNombre"];
        var usuario = config["Seed:AdminUsuario"];
        var password = config["Seed:AdminPassword"];

        if (string.IsNullOrWhiteSpace(nombre) ||
            string.IsNullOrWhiteSpace(usuario) ||
            string.IsNullOrWhiteSpace(password)) return;

        var admin = new Usuario
        {
            Nombre = nombre,
            NombreUsuario = usuario,
            CreadoEn = DateTime.UtcNow
        };

        admin.PasswordHash = new PasswordHasher<Usuario>().HashPassword(admin, password);
        admin.UsuarioRoles.Add(new UsuarioRol { RolId = 1 });

        db.Usuarios.Add(admin);
        await db.SaveChangesAsync();
    }
}