using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class CierreCajaConfiguration : IEntityTypeConfiguration<CierreCaja>
{
    public void Configure(EntityTypeBuilder<CierreCaja> builder)
    {
        builder.ToTable("CierresCaja", t =>
        {
            t.HasCheckConstraint("CK_CierresCaja_Estado", "[Estado] IN ('Abierto','Cerrado')");
            t.HasCheckConstraint("CK_CierresCaja_Apertura", "[MontoApertura] >= 0");
        });

        builder.HasIndex(c => c.Fecha).IsUnique();
        builder.Property(c => c.MontoApertura).HasDefaultValue(0m);
        builder.Property(c => c.Estado).HasConversion<string>().HasMaxLength(10);

        builder.HasOne(c => c.CerradoPor)
               .WithMany()
               .HasForeignKey(c => c.CerradoPorId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}