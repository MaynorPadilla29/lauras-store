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
    public DbSet<CierreCaja> CierresCaja => Set<CierreCaja>();
    public DbSet<Venta> Ventas => Set<Venta>();
    public DbSet<DetalleVenta> DetalleVentas => Set<DetalleVenta>();
    public DbSet<Gasto> Gastos => Set<Gasto>();
    public DbSet<Fardo> Fardos => Set<Fardo>();
    public DbSet<FardoPieza> FardoPiezas => Set<FardoPieza>();
    public DbSet<PiezaVitrina> PiezasVitrina => Set<PiezaVitrina>();
    public DbSet<RegistroAuditoria> Auditoria => Set<RegistroAuditoria>();


    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<decimal>().HavePrecision(10, 2);
    }
}