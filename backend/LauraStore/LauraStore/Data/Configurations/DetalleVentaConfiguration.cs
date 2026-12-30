using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class DetalleVentaConfiguration : IEntityTypeConfiguration<DetalleVenta>
{
    public void Configure(EntityTypeBuilder<DetalleVenta> builder)
    {
        builder.ToTable("DetalleVentas", t =>
        {
            t.HasCheckConstraint("CK_DetalleVentas_Cantidad", "[Cantidad] > 0");
            t.HasCheckConstraint("CK_DetalleVentas_Precio", "[PrecioUnitario] > 0");
            t.HasCheckConstraint("CK_DetalleVentas_Subtotal", "[Subtotal] = [Cantidad] * [PrecioUnitario]");
            t.HasCheckConstraint("CK_DetalleVentas_Tipo", "[TipoArticulo] IN ('Pieza','Accesorio')");
        });

        builder.Property(d => d.TipoArticulo).HasConversion<string>().HasMaxLength(10);

        builder.HasOne(d => d.Venta)
               .WithMany(v => v.Detalles)
               .HasForeignKey(d => d.VentaId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}