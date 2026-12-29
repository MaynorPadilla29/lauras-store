using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace LauraStore.Migrations;

/// <inheritdoc />
public partial class _20261229190329_Grupo1_Acceso : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Roles",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Nombre = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Roles", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Usuarios",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Nombre = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                NombreUsuario = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                PasswordHash = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                Activo = table.Column<bool>(type: "bit", nullable: false),
                UltimoAcceso = table.Column<DateTime>(type: "datetime2", nullable: true),
                CreadoEn = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Usuarios", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "UsuarioRoles",
            columns: table => new
            {
                UsuarioId = table.Column<int>(type: "int", nullable: false),
                RolId = table.Column<int>(type: "int", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_UsuarioRoles", x => new { x.UsuarioId, x.RolId });
                table.ForeignKey(
                    name: "FK_UsuarioRoles_Roles_RolId",
                    column: x => x.RolId,
                    principalTable: "Roles",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_UsuarioRoles_Usuarios_UsuarioId",
                    column: x => x.UsuarioId,
                    principalTable: "Usuarios",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.InsertData(
            table: "Roles",
            columns: new[] { "Id", "Nombre" },
            values: new object[,]
            {
                { 1, "Administrador" },
                { 2, "Cajera" },
                { 3, "Publicador" }
            });

        migrationBuilder.CreateIndex(
            name: "IX_Roles_Nombre",
            table: "Roles",
            column: "Nombre",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_UsuarioRoles_RolId",
            table: "UsuarioRoles",
            column: "RolId");

        migrationBuilder.CreateIndex(
            name: "IX_Usuarios_NombreUsuario",
            table: "Usuarios",
            column: "NombreUsuario",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "UsuarioRoles");

        migrationBuilder.DropTable(
            name: "Roles");

        migrationBuilder.DropTable(
            name: "Usuarios");
    }
}
