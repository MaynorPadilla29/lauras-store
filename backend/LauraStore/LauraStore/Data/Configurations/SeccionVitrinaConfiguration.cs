using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class SeccionVitrinaConfiguration : IEntityTypeConfiguration<SeccionVitrina>
{
    public void Configure(EntityTypeBuilder<SeccionVitrina> builder)
    {
        builder.ToTable("SeccionesVitrina");
        builder.Property(s => s.Nombre).HasMaxLength(50).IsRequired();
        builder.HasIndex(s => s.Nombre).IsUnique();

        builder.HasData(
            new SeccionVitrina { Id = 1, Nombre = "Surtido nuevo", Orden = 1 },
            new SeccionVitrina { Id = 2, Nombre = "Accesorios", Orden = 2 },
            new SeccionVitrina { Id = 3, Nombre = "Gorras y destacados", Orden = 3 });
    }
}