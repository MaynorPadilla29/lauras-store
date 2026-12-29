using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class FardoConfiguration : IEntityTypeConfiguration<Fardo>
{
    public void Configure(EntityTypeBuilder<Fardo> builder)
    {
        builder.ToTable("Fardos", t =>
        {
            t.HasCheckConstraint("CK_Fardos_Merma", "[PiezasMerma] >= 0");
            t.HasCheckConstraint("CK_Fardos_Tipo",
    "[Tipo] IN ('RopaHombre','RopaMujer','RopaMixta','RopaInfantil','Calcetines','Calzado','Hogar','Gorras')");
        });

        builder.Property(f => f.Tipo).HasConversion<string>().HasMaxLength(15);
        builder.Property(f => f.Nota).HasMaxLength(200);

        builder.HasOne(f => f.Gasto)
               .WithOne(g => g.Fardo)
               .HasForeignKey<Fardo>(f => f.GastoId)
               .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(f => f.CreadoPor)
               .WithMany()
               .HasForeignKey(f => f.CreadoPorId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}