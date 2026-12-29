using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class PiezaVitrinaConfiguration : IEntityTypeConfiguration<PiezaVitrina>
{
    public void Configure(EntityTypeBuilder<PiezaVitrina> builder)
    {
        builder.ToTable("PiezasVitrina");

        builder.Property(p => p.FotoUrl).HasMaxLength(300).IsRequired();
        builder.Property(p => p.Nota).HasMaxLength(200);
        builder.HasIndex(p => p.FechaPublicacion);

        builder.HasOne(p => p.SeccionVitrina)
               .WithMany()
               .HasForeignKey(p => p.SeccionVitrinaId)
               .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(p => p.PublicadoPor)
               .WithMany()
               .HasForeignKey(p => p.PublicadoPorId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}