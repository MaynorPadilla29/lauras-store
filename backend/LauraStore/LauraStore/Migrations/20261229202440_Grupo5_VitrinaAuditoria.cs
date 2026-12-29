using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LauraStore.Migrations;

/// <inheritdoc />
public partial class _20261229202440_Grupo5_VitrinaAuditoria : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Auditoria",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                UsuarioId = table.Column<int>(type: "int", nullable: true),
                Accion = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                Entidad = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                EntidadId = table.Column<int>(type: "int", nullable: true),
                Fecha = table.Column<DateTime>(type: "datetime2", nullable: false),
                Detalle = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Auditoria", x => x.Id);
                table.ForeignKey(
                    name: "FK_Auditoria_Usuarios_UsuarioId",
                    column: x => x.UsuarioId,
                    principalTable: "Usuarios",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "PiezasVitrina",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                SeccionVitrinaId = table.Column<int>(type: "int", nullable: false),
                FotoUrl = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                Nota = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                FechaPublicacion = table.Column<DateTime>(type: "datetime2", nullable: false),
                PublicadoPorId = table.Column<int>(type: "int", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_PiezasVitrina", x => x.Id);
                table.ForeignKey(
                    name: "FK_PiezasVitrina_SeccionesVitrina_SeccionVitrinaId",
                    column: x => x.SeccionVitrinaId,
                    principalTable: "SeccionesVitrina",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_PiezasVitrina_Usuarios_PublicadoPorId",
                    column: x => x.PublicadoPorId,
                    principalTable: "Usuarios",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Auditoria_Entidad_EntidadId",
            table: "Auditoria",
            columns: new[] { "Entidad", "EntidadId" });

        migrationBuilder.CreateIndex(
            name: "IX_Auditoria_Fecha",
            table: "Auditoria",
            column: "Fecha");

        migrationBuilder.CreateIndex(
            name: "IX_Auditoria_UsuarioId",
            table: "Auditoria",
            column: "UsuarioId");

        migrationBuilder.CreateIndex(
            name: "IX_PiezasVitrina_FechaPublicacion",
            table: "PiezasVitrina",
            column: "FechaPublicacion");

        migrationBuilder.CreateIndex(
            name: "IX_PiezasVitrina_PublicadoPorId",
            table: "PiezasVitrina",
            column: "PublicadoPorId");

        migrationBuilder.CreateIndex(
            name: "IX_PiezasVitrina_SeccionVitrinaId",
            table: "PiezasVitrina",
            column: "SeccionVitrinaId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Auditoria");

        migrationBuilder.DropTable(
            name: "PiezasVitrina");
    }
}
