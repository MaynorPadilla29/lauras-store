using LauraStore.Models;
using Microsoft.EntityFrameworkCore;

namespace LauraStore.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Rol> Roles => Set<Rol>();
    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<UsuarioRol> UsuarioRoles => Set<UsuarioRol>();
    public DbSet<PrecioRapido> PreciosRapidos => Set<PrecioRapido>();
    public DbSet<SeccionVitrina> SeccionesVitrina => Set<SeccionVitrina>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}