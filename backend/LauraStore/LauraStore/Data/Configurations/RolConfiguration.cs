using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class RolConfiguration : IEntityTypeConfiguration<Rol>
{
    public void Configure(EntityTypeBuilder<Rol> builder)
    {
        builder.ToTable("Roles");
        builder.Property(r => r.Nombre).HasMaxLength(30).IsRequired();
        builder.HasIndex(r => r.Nombre).IsUnique();

        builder.HasData(
            new Rol { Id = 1, Nombre = "Administrador" },
            new Rol { Id = 2, Nombre = "Cajera" },
            new Rol { Id = 3, Nombre = "Publicador" });
    }
}