using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class FardoPiezaConfiguration : IEntityTypeConfiguration<FardoPieza>
{
    public void Configure(EntityTypeBuilder<FardoPieza> builder)
    {
        builder.ToTable("FardoPiezas", t =>
        {
            t.HasCheckConstraint("CK_FardoPiezas_Precio", "[Precio] > 0");
            t.HasCheckConstraint("CK_FardoPiezas_Cantidad", "[Cantidad] > 0");
        });

        builder.HasIndex(p => new { p.FardoId, p.Precio }).IsUnique();

        builder.HasOne(p => p.Fardo)
               .WithMany(f => f.Piezas)
               .HasForeignKey(p => p.FardoId)
               .OnDelete(DeleteBehavior.Cascade);
    }
}