#include "ReporteDatabase.h"
#include "Conexion.h"
#include "SqlUtf8.h"
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

using namespace std;

namespace {

    // Agrega una condición y su valor solo si el filtro tiene datos.
    void agregarFiltro(vector<string>& condiciones, vector<wstring>& valores,
        const string& valor, const string& condicion) {
        if (valor.empty()) return;
        condiciones.push_back(condicion);
        valores.push_back(aWide(valor));
    }

    // Igual que agregarFiltro, pero para identificadores numéricos (0 = sin filtro).
    void agregarFiltroNumero(vector<string>& condiciones, vector<wstring>& valores,
        int valor, const string& condicion) {
        if (valor <= 0) return;
        condiciones.push_back(condicion);
        valores.push_back(aWide(to_string(valor)));
    }

    // Une las condiciones en una cláusula WHERE (vacía si no hay filtros).
    string clausulaWhere(const vector<string>& condiciones) {
        if (condiciones.empty()) return "";
        string where = " WHERE ";
        for (size_t i = 0; i < condiciones.size(); ++i) {
            if (i > 0) where += " AND ";
            where += condiciones[i];
        }
        return where;
    }

    // Une las condiciones para el ON de un LEFT JOIN.
    string clausulaAnd(const vector<string>& condiciones) {
        string extra;
        for (const auto& condicion : condiciones)
            extra += " AND " + condicion;
        return extra;
    }

    // Asocia cada valor al signo ? que le corresponde, en orden.
    // Los indicadores deben seguir vivos hasta ejecutar la sentencia.
    void bindFiltros(SQLHSTMT stmt, const vector<wstring>& valores, vector<SQLLEN>& indicadores) {
        indicadores.assign(valores.size(), 0);
        for (size_t i = 0; i < valores.size(); ++i)
            bindTexto(stmt, static_cast<SQLUSMALLINT>(i + 1), valores[i], indicadores[i], 100);
    }

    void unirValores(vector<wstring>& destino, const vector<wstring>& origen) {
        destino.insert(destino.end(), origen.begin(), origen.end());
    }

    int leerEntero(SQLHSTMT stmt, SQLUSMALLINT columna) {
        SQLINTEGER valor = 0;
        SQLLEN indicador = 0;
        if (!SQL_SUCCEEDED(SQLGetData(stmt, columna, SQL_C_SLONG, &valor, sizeof(valor), &indicador)))
            return 0;
        return indicador == SQL_NULL_DATA ? 0 : static_cast<int>(valor);
    }

    bool leerBooleano(SQLHSTMT stmt, SQLUSMALLINT columna) {
        SQLCHAR valor = 0;
        SQLLEN indicador = 0;
        if (!SQL_SUCCEEDED(SQLGetData(stmt, columna, SQL_C_BIT, &valor, sizeof(valor), &indicador)))
            return false;
        return indicador != SQL_NULL_DATA && valor != 0;
    }

    void ejecutarConsulta(SQLHSTMT stmt, const string& sql, const string& mensaje) {
        if (!SQL_SUCCEEDED(::ejecutar(stmt, sql)))
            throw runtime_error(mensaje);
    }

} // namespace

ReporteDatabase::ReporteDatabase(string connectionString)
    : connStr_(std::move(connectionString)) {
}

// BÁSICO: inscripciones con evento, charla, fecha y asistencia.
vector<FilaInscripcion> ReporteDatabase::inscripciones(const FiltrosReporte& fl) const {
    Conexion con(connStr_);

    vector<string> condiciones;
    vector<wstring> valores;
    agregarFiltroNumero(condiciones, valores, fl.eventoId, "e.Id = CAST(? AS INT)");
    agregarFiltro(condiciones, valores, fl.desde, "CAST(i.Fecha AS date) >= CAST(? AS DATE)");
    agregarFiltro(condiciones, valores, fl.hasta, "CAST(i.Fecha AS date) <= CAST(? AS DATE)");
    if (fl.soloAsistieron)
        condiciones.push_back("i.Asistio = 1");

    const string sql =
        "SELECT i.Id, ISNULL(a.Nombre, ''), ISNULL(e.Nombre, ''), ISNULL(c.Titulo, ''), "
        "CONVERT(VARCHAR(10), i.Fecha, 23), i.Asistio "
        "FROM Inscripciones AS i "
        "JOIN Asistentes AS a ON a.Id = i.AsistenteId "
        "JOIN Charlas AS c ON c.Id = i.CharlaId "
        "JOIN Eventos AS e ON e.Id = c.EventoId" +
        clausulaWhere(condiciones) +
        " ORDER BY e.Nombre, c.Titulo, a.Nombre";

    vector<SQLLEN> indicadores;
    bindFiltros(con.stmt, valores, indicadores);
    ejecutarConsulta(con.stmt, sql, "Error en el reporte de inscripciones.");

    vector<FilaInscripcion> filas;
    while (true) {
        const SQLRETURN ret = SQLFetch(con.stmt);
        if (ret == SQL_NO_DATA) break;
        if (!SQL_SUCCEEDED(ret))
            throw runtime_error("Error al leer el reporte de inscripciones.");

        FilaInscripcion f;
        f.id = leerEntero(con.stmt, 1);
        f.asistente = leerTexto(con.stmt, 2);
        f.evento = leerTexto(con.stmt, 3);
        f.charla = leerTexto(con.stmt, 4);
        f.fecha = leerTexto(con.stmt, 5);
        f.asistio = leerBooleano(con.stmt, 6);

        filas.push_back(f);
    }
    return filas;
}

// INTERMEDIO: totales por evento. El rango de fechas se aplica a las
// inscripciones, no a las fechas del evento.
vector<FilaEventoResumen> ReporteDatabase::resumenEventos(const FiltrosReporte& fl) const {
    Conexion con(connStr_);

    vector<string> condicionesFecha;
    vector<wstring> valoresFecha;
    agregarFiltro(condicionesFecha, valoresFecha, fl.desde, "CAST(i.Fecha AS date) >= CAST(? AS DATE)");
    agregarFiltro(condicionesFecha, valoresFecha, fl.hasta, "CAST(i.Fecha AS date) <= CAST(? AS DATE)");

    vector<string> condiciones;
    vector<wstring> valoresWhere;
    agregarFiltroNumero(condiciones, valoresWhere, fl.eventoId, "e.Id = CAST(? AS INT)");

    // Los parámetros del ON van antes que los del WHERE.
    vector<wstring> valores = valoresFecha;
    unirValores(valores, valoresWhere);

    const string sql =
        "SELECT e.Id, ISNULL(e.Nombre, ''), CONVERT(VARCHAR(10), e.FechaInicio, 23), "
        "CONVERT(VARCHAR(10), e.FechaFin, 23), COUNT(DISTINCT c.Id), "
        "COUNT(DISTINCT i.Id), "
        "ISNULL(SUM(CASE WHEN i.Asistio = 1 THEN 1 ELSE 0 END), 0) "
        "FROM Eventos AS e "
        "LEFT JOIN Charlas AS c ON c.EventoId = e.Id "
        "LEFT JOIN Inscripciones AS i ON i.CharlaId = c.Id" +
        clausulaAnd(condicionesFecha) +
        clausulaWhere(condiciones) +
        " GROUP BY e.Id, e.Nombre, e.FechaInicio, e.FechaFin "
        " ORDER BY e.FechaInicio, e.Nombre";

    vector<SQLLEN> indicadores;
    bindFiltros(con.stmt, valores, indicadores);
    ejecutarConsulta(con.stmt, sql, "Error en el reporte de resumen por evento.");

    vector<FilaEventoResumen> filas;
    while (true) {
        const SQLRETURN ret = SQLFetch(con.stmt);
        if (ret == SQL_NO_DATA) break;
        if (!SQL_SUCCEEDED(ret))
            throw runtime_error("Error al leer el reporte de resumen por evento.");

        FilaEventoResumen f;
        f.eventoId = leerEntero(con.stmt, 1);
        f.evento = leerTexto(con.stmt, 2);
        f.inicio = leerTexto(con.stmt, 3);
        f.fin = leerTexto(con.stmt, 4);
        f.charlas = leerEntero(con.stmt, 5);
        f.inscritos = leerEntero(con.stmt, 6);
        f.asistentes = leerEntero(con.stmt, 7);

        filas.push_back(f);
    }
    return filas;
}

// INTERMEDIO: certificados emitidos con asistente, evento y fecha de emisión.
vector<FilaCertificado> ReporteDatabase::certificadosEmitidos(const FiltrosReporte& fl) const {
    Conexion con(connStr_);

    vector<string> condiciones;
    vector<wstring> valores;
    agregarFiltroNumero(condiciones, valores, fl.eventoId, "e.Id = CAST(? AS INT)");
    agregarFiltro(condiciones, valores, fl.desde, "CAST(ce.FechaEmision AS date) >= CAST(? AS DATE)");
    agregarFiltro(condiciones, valores, fl.hasta, "CAST(ce.FechaEmision AS date) <= CAST(? AS DATE)");

    const string sql =
        "SELECT ce.Id, a.Id, ISNULL(a.Nombre, ''), ISNULL(a.Correo, ''), e.Id, "
        "ISNULL(e.Nombre, ''), ISNULL(c.Titulo, ''), ISNULL(ce.Codigo, ''), "
        "CONVERT(VARCHAR(10), ce.FechaEmision, 23) "
        "FROM Certificados AS ce "
        "JOIN Inscripciones AS i ON i.Id = ce.InscripcionId "
        "JOIN Asistentes AS a ON a.Id = i.AsistenteId "
        "JOIN Charlas AS c ON c.Id = i.CharlaId "
        "JOIN Eventos AS e ON e.Id = c.EventoId" +
        clausulaWhere(condiciones) +
        " ORDER BY ce.FechaEmision DESC, ce.Id DESC";

    vector<SQLLEN> indicadores;
    bindFiltros(con.stmt, valores, indicadores);
    ejecutarConsulta(con.stmt, sql, "Error en el reporte de certificados emitidos.");

    vector<FilaCertificado> filas;
    while (true) {
        const SQLRETURN ret = SQLFetch(con.stmt);
        if (ret == SQL_NO_DATA) break;
        if (!SQL_SUCCEEDED(ret))
            throw runtime_error("Error al leer el reporte de certificados emitidos.");

        FilaCertificado f;
        f.id = leerEntero(con.stmt, 1);
        f.asistenteId = leerEntero(con.stmt, 2);
        f.asistente = leerTexto(con.stmt, 3);
        f.correo = leerTexto(con.stmt, 4);
        f.eventoId = leerEntero(con.stmt, 5);
        f.evento = leerTexto(con.stmt, 6);
        f.charla = leerTexto(con.stmt, 7);
        f.codigo = leerTexto(con.stmt, 8);
        f.fechaEmision = leerTexto(con.stmt, 9);

        filas.push_back(f);
    }
    return filas;
}
