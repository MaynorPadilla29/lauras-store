using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace LauraStore.Migrations;

/// <inheritdoc />
public partial class _20261229193131_Grupo2_Catalogos : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "PreciosRapidos",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Monto = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                Activo = table.Column<bool>(type: "bit", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_PreciosRapidos", x => x.Id);
                table.CheckConstraint("CK_PreciosRapidos_Monto", "[Monto] > 0");
            });

        migrationBuilder.CreateTable(
            name: "SeccionesVitrina",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Nombre = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                Orden = table.Column<int>(type: "int", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_SeccionesVitrina", x => x.Id);
            });

        migrationBuilder.InsertData(
            table: "PreciosRapidos",
            columns: new[] { "Id", "Activo", "Monto" },
            values: new object[,]
            {
                { 1, true, 10m },
                { 2, true, 15m },
                { 3, true, 25m },
                { 4, true, 30m },
                { 5, true, 35m },
                { 6, true, 40m },
                { 7, true, 50m },
                { 8, true, 65m },
                { 9, true, 80m },
                { 10, true, 100m },
                { 11, true, 120m },
                { 12, true, 150m },
                { 13, true, 180m },
                { 14, true, 200m },
                { 15, true, 250m },
                { 16, true, 300m },
                { 17, true, 350m },
                { 18, true, 400m },
                { 19, true, 450m },
                { 20, true, 500m },
                { 21, true, 550m },
                { 22, true, 600m },
                { 23, true, 650m },
                { 24, true, 700m },
                { 25, true, 750m },
                { 26, true, 800m },
                { 27, true, 850m }
            });

        migrationBuilder.InsertData(
            table: "SeccionesVitrina",
            columns: new[] { "Id", "Nombre", "Orden" },
            values: new object[,]
            {
                { 1, "Surtido nuevo", 1 },
                { 2, "Accesorios", 2 },
                { 3, "Gorras y destacados", 3 }
            });

        migrationBuilder.CreateIndex(
            name: "IX_PreciosRapidos_Monto",
            table: "PreciosRapidos",
            column: "Monto",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_SeccionesVitrina_Nombre",
            table: "SeccionesVitrina",
            column: "Nombre",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "PreciosRapidos");

        migrationBuilder.DropTable(
            name: "SeccionesVitrina");
    }
}
