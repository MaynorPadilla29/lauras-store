using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LauraStore.Migrations;

/// <inheritdoc />
public partial class _20261229201522_Grupo4_GastosFardos : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Gastos",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Fecha = table.Column<DateOnly>(type: "date", nullable: false),
                Categoria = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                Monto = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                Descripcion = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                NumeroFactura = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                Rtn = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                FotoUrl = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: true),
                Estado = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                CreadoPorId = table.Column<int>(type: "int", nullable: false),
                CreadoEn = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Gastos", x => x.Id);
                table.CheckConstraint("CK_Gastos_Categoria", "[Categoria] IN ('Fardo','Accesorios','Alquiler','Energia','Agua','Planilla','Insumos','Otros')");
                table.CheckConstraint("CK_Gastos_Estado", "[Estado] IN ('Activo','Anulado')");
                table.CheckConstraint("CK_Gastos_Monto", "[Monto] > 0");
                table.ForeignKey(
                    name: "FK_Gastos_Usuarios_CreadoPorId",
                    column: x => x.CreadoPorId,
                    principalTable: "Usuarios",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "Fardos",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                GastoId = table.Column<int>(type: "int", nullable: false),
                Tipo = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                PiezasMerma = table.Column<int>(type: "int", nullable: false),
                Nota = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                FechaClasificacion = table.Column<DateOnly>(type: "date", nullable: true),
                CreadoPorId = table.Column<int>(type: "int", nullable: false),
                CreadoEn = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Fardos", x => x.Id);
                table.CheckConstraint("CK_Fardos_Merma", "[PiezasMerma] >= 0");
                table.CheckConstraint("CK_Fardos_Tipo", "[Tipo] IN ('RopaHombre','RopaMujer','RopaMixta','RopaInfantil','Calcetines','Calzado','Hogar','Gorras')");
                table.ForeignKey(
                    name: "FK_Fardos_Gastos_GastoId",
                    column: x => x.GastoId,
                    principalTable: "Gastos",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_Fardos_Usuarios_CreadoPorId",
                    column: x => x.CreadoPorId,
                    principalTable: "Usuarios",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "FardoPiezas",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                FardoId = table.Column<int>(type: "int", nullable: false),
                Precio = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                Cantidad = table.Column<int>(type: "int", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_FardoPiezas", x => x.Id);
                table.CheckConstraint("CK_FardoPiezas_Cantidad", "[Cantidad] > 0");
                table.CheckConstraint("CK_FardoPiezas_Precio", "[Precio] > 0");
                table.ForeignKey(
                    name: "FK_FardoPiezas_Fardos_FardoId",
                    column: x => x.FardoId,
                    principalTable: "Fardos",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_FardoPiezas_FardoId_Precio",
            table: "FardoPiezas",
            columns: new[] { "FardoId", "Precio" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Fardos_CreadoPorId",
            table: "Fardos",
            column: "CreadoPorId");

        migrationBuilder.CreateIndex(
            name: "IX_Fardos_GastoId",
            table: "Fardos",
            column: "GastoId",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Gastos_CreadoPorId",
            table: "Gastos",
            column: "CreadoPorId");

        migrationBuilder.CreateIndex(
            name: "IX_Gastos_Fecha",
            table: "Gastos",
            column: "Fecha");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "FardoPiezas");

        migrationBuilder.DropTable(
            name: "Fardos");

        migrationBuilder.DropTable(
            name: "Gastos");
    }
}
