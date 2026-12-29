using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class PrecioRapidoConfiguration : IEntityTypeConfiguration<PrecioRapido>
{
    public void Configure(EntityTypeBuilder<PrecioRapido> builder)
    {
        builder.ToTable("PreciosRapidos", t =>
            t.HasCheckConstraint("CK_PreciosRapidos_Monto", "[Monto] > 0"));

        builder.Property(p => p.Monto).HasPrecision(10, 2);
        builder.HasIndex(p => p.Monto).IsUnique();

        var montos = new[]
        {
            10m, 15m, 25m, 30m, 35m, 40m, 50m, 65m, 80m,
            100m, 120m, 150m, 180m, 200m, 250m, 300m, 350m,
            400m, 450m, 500m, 550m, 600m, 650m, 700m, 750m, 800m, 850m
        };

        builder.HasData(montos.Select((monto, i) =>
            new PrecioRapido { Id = i + 1, Monto = monto }));
    }
}