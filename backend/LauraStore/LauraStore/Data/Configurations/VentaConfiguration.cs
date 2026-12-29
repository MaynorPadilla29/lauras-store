using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class VentaConfiguration : IEntityTypeConfiguration<Venta>
{
    public void Configure(EntityTypeBuilder<Venta> builder)
    {
        builder.ToTable("Ventas", t =>
        {
            t.HasCheckConstraint("CK_Ventas_Total", "[Total] > 0");
            t.HasCheckConstraint("CK_Ventas_Pagos",
                "[MontoEfectivo] >= 0 AND [MontoPos] >= 0 AND [MontoEfectivo] + [MontoPos] = [Total]");
            t.HasCheckConstraint("CK_Ventas_Cambio",
                "[EfectivoRecibido] - [Cambio] = [MontoEfectivo]");
            t.HasCheckConstraint("CK_Ventas_Estado", "[Estado] IN ('Emitida','Anulada')");
            t.HasCheckConstraint("CK_Ventas_Metodo", "[MetodoPago] IN ('Efectivo','Pos','Mixto')");
            t.HasCheckConstraint("CK_Ventas_Anulacion",
                "[Estado] <> 'Anulada' OR [MotivoAnulacion] IS NOT NULL");
        });

        builder.Property(v => v.NumeroTicket).HasMaxLength(20);
        builder.HasIndex(v => v.NumeroTicket).IsUnique();
        builder.HasIndex(v => v.FechaLocal);

        builder.Property(v => v.MetodoPago).HasConversion<string>().HasMaxLength(10);
        builder.Property(v => v.Estado).HasConversion<string>().HasMaxLength(10);
        builder.Property(v => v.MotivoAnulacion).HasMaxLength(200);

        builder.HasOne(v => v.CierreCaja)
               .WithMany(c => c.Ventas)
               .HasForeignKey(v => v.CierreCajaId)
               .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(v => v.Usuario)
               .WithMany()
               .HasForeignKey(v => v.UsuarioId)
               .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(v => v.AnuladaPor)
               .WithMany()
               .HasForeignKey(v => v.AnuladaPorId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}