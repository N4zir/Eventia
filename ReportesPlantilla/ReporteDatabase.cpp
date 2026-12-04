#include "ReporteDatabase.h"
#include "Conexion.h"
#include "SqlUtf8.h"
#include <stdexcept>
#include <vector>

using namespace std;

namespace {

    // Agrega una condición y su valor solo si el filtro tiene datos
    void agregarFiltro(vector<string>& condiciones, vector<wstring>& valores,
        const string& valor, const string& condicion) {
        if (valor.empty()) return;
        condiciones.push_back(condicion);
        valores.push_back(aWide(valor));
    }

    // Une las condiciones en una cláusula WHERE (vacía si no hay filtros)
    string clausulaWhere(const vector<string>& condiciones) {
        if (condiciones.empty()) return "";
        string where = " WHERE ";
        for (size_t i = 0; i < condiciones.size(); ++i) {
            if (i > 0) where += " AND ";
            where += condiciones[i];
        }
        return where;
    }

    // Asocia cada valor al signo ? que le corresponde, en orden.
    // Los indicadores deben seguir vivos hasta ejecutar la sentencia.
    void bindFiltros(SQLHSTMT stmt, const vector<wstring>& valores, vector<SQLLEN>& indicadores) {
        indicadores.assign(valores.size(), 0);
        for (size_t i = 0; i < valores.size(); ++i)
            bindTexto(stmt, static_cast<SQLUSMALLINT>(i + 1), valores[i], indicadores[i], 100);
    }

} // namespace

ReporteDatabase::ReporteDatabase(string connectionString)
    : connStr_(connectionString) {
}

// BÁSICO: sin filtros. LEFT JOIN para incluir clientes sin vehículos.
vector<FilaClienteVehiculo> ReporteDatabase::clientesVehiculos() {
    Conexion con(connStr_);

    const string sql =
        "SELECT c.Id, c.Nombre, ISNULL(c.Telefono, ''), ISNULL(v.Placa, ''), "
        "ISNULL(v.Marca, ''), ISNULL(v.Modelo, ''), ISNULL(v.Anio, 0) "
        "FROM Clientes c LEFT JOIN Vehiculos v ON v.ClienteId = c.Id "
        "ORDER BY c.Nombre, v.Placa";
    if (!SQL_SUCCEEDED(ejecutar(con.stmt, sql)))
        throw runtime_error("Error en el reporte de clientes y vehiculos.");

    vector<FilaClienteVehiculo> filas;
    while (SQL_SUCCEEDED(SQLFetch(con.stmt))) {
        FilaClienteVehiculo f;
        SQLINTEGER id = 0, anio = 0;

        SQLGetData(con.stmt, 1, SQL_C_SLONG, &id, 0, nullptr);
        f.clienteId = static_cast<int>(id);
        f.cliente = leerTexto(con.stmt, 2);
        f.telefono = leerTexto(con.stmt, 3);
        f.placa = leerTexto(con.stmt, 4);
        f.marca = leerTexto(con.stmt, 5);
        f.modelo = leerTexto(con.stmt, 6);
        SQLGetData(con.stmt, 7, SQL_C_SLONG, &anio, 0, nullptr);
        f.anio = static_cast<int>(anio);

        filas.push_back(f);
    }
    return filas;
}

// INTERMEDIO: agrupa por servicio. Los filtros van antes del GROUP BY.
vector<FilaServicioVendido> ReporteDatabase::serviciosVendidos(const FiltrosServicios& fl) {
    Conexion con(connStr_);

    vector<string> condiciones;
    vector<wstring> valores;
    agregarFiltro(condiciones, valores, fl.desde, "o.FechaIngreso >= CAST(? AS DATE)");
    agregarFiltro(condiciones, valores, fl.hasta, "o.FechaIngreso <= CAST(? AS DATE)");
    agregarFiltro(condiciones, valores, fl.servicioId, "s.Id = CAST(? AS INT)");

    const string sql =
        "SELECT s.Id, s.Nombre, COUNT(DISTINCT os.OrdenId), ISNULL(SUM(os.Cantidad), 0), "
        "ISNULL(SUM(os.Cantidad * os.PrecioAplicado), 0) "
        "FROM Servicios s "
        "JOIN OrdenServicios os ON os.ServicioId = s.Id "
        "JOIN Ordenes o ON o.Id = os.OrdenId" +
        clausulaWhere(condiciones) +
        " GROUP BY s.Id, s.Nombre "
        " ORDER BY SUM(os.Cantidad * os.PrecioAplicado) DESC";

    vector<SQLLEN> indicadores;
    bindFiltros(con.stmt, valores, indicadores);

    if (!SQL_SUCCEEDED(ejecutar(con.stmt, sql)))
        throw runtime_error("Error en el reporte de servicios vendidos.");

    vector<FilaServicioVendido> filas;
    while (SQL_SUCCEEDED(SQLFetch(con.stmt))) {
        FilaServicioVendido f;
        SQLINTEGER id = 0, ordenes = 0, cantidad = 0;
        SQLDOUBLE ingreso = 0;

        SQLGetData(con.stmt, 1, SQL_C_SLONG, &id, 0, nullptr);
        f.servicioId = static_cast<int>(id);
        f.servicio = leerTexto(con.stmt, 2);
        SQLGetData(con.stmt, 3, SQL_C_SLONG, &ordenes, 0, nullptr);
        f.ordenes = static_cast<int>(ordenes);
        SQLGetData(con.stmt, 4, SQL_C_SLONG, &cantidad, 0, nullptr);
        f.cantidad = static_cast<int>(cantidad);
        SQLGetData(con.stmt, 5, SQL_C_DOUBLE, &ingreso, 0, nullptr);
        f.ingreso = ingreso;

        filas.push_back(f);
    }
    return filas;
}

// AVANZADO: cuatro JOIN y siete filtros combinables
vector<FilaFactura> ReporteDatabase::facturacion(const FiltrosFactura& fl) {
    Conexion con(connStr_);

    vector<string> condiciones;
    vector<wstring> valores;
    agregarFiltro(condiciones, valores, fl.desde, "f.FechaEmision >= CAST(? AS DATE)");
    agregarFiltro(condiciones, valores, fl.hasta, "f.FechaEmision <= CAST(? AS DATE)");
    agregarFiltro(condiciones, valores, fl.estado, "o.Estado = ?");
    agregarFiltro(condiciones, valores, fl.mecanicoId, "m.Id = CAST(? AS INT)");
    agregarFiltro(condiciones, valores, fl.clienteId, "c.Id = CAST(? AS INT)");
    agregarFiltro(condiciones, valores, fl.montoMin, "f.Monto >= CAST(? AS DECIMAL(10,2))");
    agregarFiltro(condiciones, valores, fl.montoMax, "f.Monto <= CAST(? AS DECIMAL(10,2))");

    const string sql =
        "SELECT f.Id, f.OrdenId, CONVERT(VARCHAR(10), f.FechaEmision, 23), c.Nombre, "
        "v.Placa, m.Nombre, o.Estado, f.Monto "
        "FROM Facturas f "
        "JOIN Ordenes o ON o.Id = f.OrdenId "
        "JOIN Vehiculos v ON v.Id = o.VehiculoId "
        "JOIN Clientes c ON c.Id = v.ClienteId "
        "JOIN Mecanicos m ON m.Id = o.MecanicoId" +
        clausulaWhere(condiciones) +
        " ORDER BY f.FechaEmision DESC, f.Id DESC";

    vector<SQLLEN> indicadores;
    bindFiltros(con.stmt, valores, indicadores);

    if (!SQL_SUCCEEDED(ejecutar(con.stmt, sql)))
        throw runtime_error("Error en el reporte de facturacion.");

    vector<FilaFactura> filas;
    while (SQL_SUCCEEDED(SQLFetch(con.stmt))) {
        FilaFactura f;
        SQLINTEGER id = 0, ordenId = 0;
        SQLDOUBLE monto = 0;

        SQLGetData(con.stmt, 1, SQL_C_SLONG, &id, 0, nullptr);
        SQLGetData(con.stmt, 2, SQL_C_SLONG, &ordenId, 0, nullptr);
        f.id = static_cast<int>(id);
        f.ordenId = static_cast<int>(ordenId);
        f.fecha = leerTexto(con.stmt, 3);
        f.cliente = leerTexto(con.stmt, 4);
        f.placa = leerTexto(con.stmt, 5);
        f.mecanico = leerTexto(con.stmt, 6);
        f.estadoOrden = leerTexto(con.stmt, 7);
        SQLGetData(con.stmt, 8, SQL_C_DOUBLE, &monto, 0, nullptr);
        f.monto = monto;

        filas.push_back(f);
    }
    return filas;
}