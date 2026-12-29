using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class GastoConfiguration : IEntityTypeConfiguration<Gasto>
{
    public void Configure(EntityTypeBuilder<Gasto> builder)
    {
        builder.ToTable("Gastos", t =>
        {
            t.HasCheckConstraint("CK_Gastos_Monto", "[Monto] > 0");
            t.HasCheckConstraint("CK_Gastos_Categoria",
                "[Categoria] IN ('Fardo','Accesorios','Alquiler','Energia','Agua','Planilla','Insumos','Otros')");
            t.HasCheckConstraint("CK_Gastos_Estado", "[Estado] IN ('Activo','Anulado')");
        });

        builder.Property(g => g.Categoria).HasConversion<string>().HasMaxLength(15);
        builder.Property(g => g.Estado).HasConversion<string>().HasMaxLength(10);
        builder.Property(g => g.Descripcion).HasMaxLength(200);
        builder.Property(g => g.NumeroFactura).HasMaxLength(30);
        builder.Property(g => g.Rtn).HasMaxLength(20);
        builder.Property(g => g.FotoUrl).HasMaxLength(300);

        builder.HasIndex(g => g.Fecha);

        builder.HasOne(g => g.CreadoPor)
               .WithMany()
               .HasForeignKey(g => g.CreadoPorId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}