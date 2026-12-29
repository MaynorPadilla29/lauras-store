using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LauraStore.Migrations;

/// <inheritdoc />
public partial class _20261229195221_Grupo3_Ventas : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "CierresCaja",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Fecha = table.Column<DateOnly>(type: "date", nullable: false),
                MontoApertura = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false, defaultValue: 0m),
                EfectivoContado = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: true),
                Estado = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                CerradoPorId = table.Column<int>(type: "int", nullable: true),
                CerradoEn = table.Column<DateTime>(type: "datetime2", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_CierresCaja", x => x.Id);
                table.CheckConstraint("CK_CierresCaja_Apertura", "[MontoApertura] >= 0");
                table.CheckConstraint("CK_CierresCaja_Estado", "[Estado] IN ('Abierto','Cerrado')");
                table.ForeignKey(
                    name: "FK_CierresCaja_Usuarios_CerradoPorId",
                    column: x => x.CerradoPorId,
                    principalTable: "Usuarios",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "Ventas",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                NumeroTicket = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                FechaHora = table.Column<DateTime>(type: "datetime2", nullable: false),
                FechaLocal = table.Column<DateOnly>(type: "date", nullable: false),
                CierreCajaId = table.Column<int>(type: "int", nullable: false),
                UsuarioId = table.Column<int>(type: "int", nullable: false),
                Total = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                MetodoPago = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                MontoEfectivo = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                MontoPos = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                EfectivoRecibido = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                Cambio = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                Estado = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                AnuladaPorId = table.Column<int>(type: "int", nullable: true),
                AnuladaEn = table.Column<DateTime>(type: "datetime2", nullable: true),
                MotivoAnulacion = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Ventas", x => x.Id);
                table.CheckConstraint("CK_Ventas_Anulacion", "[Estado] <> 'Anulada' OR [MotivoAnulacion] IS NOT NULL");
                table.CheckConstraint("CK_Ventas_Cambio", "[EfectivoRecibido] - [Cambio] = [MontoEfectivo]");
                table.CheckConstraint("CK_Ventas_Estado", "[Estado] IN ('Emitida','Anulada')");
                table.CheckConstraint("CK_Ventas_Metodo", "[MetodoPago] IN ('Efectivo','Pos','Mixto')");
                table.CheckConstraint("CK_Ventas_Pagos", "[MontoEfectivo] >= 0 AND [MontoPos] >= 0 AND [MontoEfectivo] + [MontoPos] = [Total]");
                table.CheckConstraint("CK_Ventas_Total", "[Total] > 0");
                table.ForeignKey(
                    name: "FK_Ventas_CierresCaja_CierreCajaId",
                    column: x => x.CierreCajaId,
                    principalTable: "CierresCaja",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_Ventas_Usuarios_AnuladaPorId",
                    column: x => x.AnuladaPorId,
                    principalTable: "Usuarios",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_Ventas_Usuarios_UsuarioId",
                    column: x => x.UsuarioId,
                    principalTable: "Usuarios",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "DetalleVentas",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                VentaId = table.Column<int>(type: "int", nullable: false),
                TipoArticulo = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                Cantidad = table.Column<int>(type: "int", nullable: false),
                PrecioUnitario = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                Subtotal = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                EsPrecioLibre = table.Column<bool>(type: "bit", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_DetalleVentas", x => x.Id);
                table.CheckConstraint("CK_DetalleVentas_Cantidad", "[Cantidad] > 0");
                table.CheckConstraint("CK_DetalleVentas_Precio", "[PrecioUnitario] > 0");
                table.CheckConstraint("CK_DetalleVentas_Subtotal", "[Subtotal] = [Cantidad] * [PrecioUnitario]");
                table.CheckConstraint("CK_DetalleVentas_Tipo", "[TipoArticulo] IN ('Pieza','Accesorio')");
                table.ForeignKey(
                    name: "FK_DetalleVentas_Ventas_VentaId",
                    column: x => x.VentaId,
                    principalTable: "Ventas",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_CierresCaja_CerradoPorId",
            table: "CierresCaja",
            column: "CerradoPorId");

        migrationBuilder.CreateIndex(
            name: "IX_CierresCaja_Fecha",
            table: "CierresCaja",
            column: "Fecha",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_DetalleVentas_VentaId",
            table: "DetalleVentas",
            column: "VentaId");

        migrationBuilder.CreateIndex(
            name: "IX_Ventas_AnuladaPorId",
            table: "Ventas",
            column: "AnuladaPorId");

        migrationBuilder.CreateIndex(
            name: "IX_Ventas_CierreCajaId",
            table: "Ventas",
            column: "CierreCajaId");

        migrationBuilder.CreateIndex(
            name: "IX_Ventas_FechaLocal",
            table: "Ventas",
            column: "FechaLocal");

        migrationBuilder.CreateIndex(
            name: "IX_Ventas_NumeroTicket",
            table: "Ventas",
            column: "NumeroTicket",
            unique: true,
            filter: "[NumeroTicket] IS NOT NULL");

        migrationBuilder.CreateIndex(
            name: "IX_Ventas_UsuarioId",
            table: "Ventas",
            column: "UsuarioId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "DetalleVentas");

        migrationBuilder.DropTable(
            name: "Ventas");

        migrationBuilder.DropTable(
            name: "CierresCaja");
    }
}
