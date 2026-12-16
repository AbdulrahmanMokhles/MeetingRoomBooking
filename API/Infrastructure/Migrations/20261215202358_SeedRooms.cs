using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class SeedRooms : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Rooms",
                columns: new[] { "Id", "Capacity", "CreatedAt", "Floor", "Name", "Slug", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, 8, new DateTime(2026, 12, 15, 8, 0, 0, 0, DateTimeKind.Utc), 1, "Atlas", "atlas", null },
                    { 2, 12, new DateTime(2026, 12, 15, 8, 1, 0, 0, DateTimeKind.Utc), 2, "Nile", "nile", null },
                    { 3, 6, new DateTime(2026, 12, 15, 8, 2, 0, 0, DateTimeKind.Utc), 1, "Oasis", "oasis", null },
                    { 4, 20, new DateTime(2026, 12, 15, 8, 3, 0, 0, DateTimeKind.Utc), 3, "Pyramid", "pyramid", null },
                    { 5, 10, new DateTime(2026, 12, 15, 8, 4, 0, 0, DateTimeKind.Utc), 2, "Delta", "delta", null }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "Rooms",
                keyColumn: "Id",
                keyValue: 5);
        }
    }
}
