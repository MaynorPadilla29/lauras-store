using LauraStore.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LauraStore.Data.Configurations;

public class RegistroAuditoriaConfiguration : IEntityTypeConfiguration<RegistroAuditoria>
{
    public void Configure(EntityTypeBuilder<RegistroAuditoria> builder)
    {
        builder.ToTable("Auditoria");

        builder.Property(a => a.Accion).HasMaxLength(50).IsRequired();
        builder.Property(a => a.Entidad).HasMaxLength(50).IsRequired();
        builder.Property(a => a.Detalle).HasMaxLength(500);

        builder.HasIndex(a => a.Fecha);
        builder.HasIndex(a => new { a.Entidad, a.EntidadId });

        builder.HasOne(a => a.Usuario)
               .WithMany()
               .HasForeignKey(a => a.UsuarioId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}