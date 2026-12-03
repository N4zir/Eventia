#include "ReporteDatabase.h"
#include "Conexion.h"
#include "SqlUtf8.h"
#include <chrono>
#include <ctime>
#include <sstream>
#include <stdexcept>
#include <utility>

using namespace std;

namespace {

    ValorReporte texto(const string& valor) {
        return ValorReporte::deTexto(valor);
    }

    ValorReporte numero(double valor) {
        return ValorReporte::deNumero(valor);
    }

    string fechaCorta(const string& valor) {
        return valor.size() >= 10 ? valor.substr(0, 10) : valor;
    }

    double porcentaje(double parte, double total) {
        return total > 0.0 ? parte * 100.0 / total : 0.0;
    }

    string hoyISO() {
        const auto ahora = chrono::system_clock::to_time_t(chrono::system_clock::now());
        tm tiempo{};
        localtime_s(&tiempo, &ahora);
        ostringstream salida;
        salida << put_time(&tiempo, "%Y-%m-%d");
        return salida.str();
    }

    string ahoraISO() {
        const auto ahora = chrono::system_clock::to_time_t(chrono::system_clock::now());
        tm tiempo{};
        localtime_s(&tiempo, &ahora);
        ostringstream salida;
        salida << put_time(&tiempo, "%Y-%m-%dT%H:%M:%S");
        return salida.str();
    }

    double leerNumero(SQLHSTMT stmt, SQLUSMALLINT columna) {
        double valor = 0.0;
        SQLLEN indicador = 0;
        if (!SQL_SUCCEEDED(SQLGetData(stmt, columna, SQL_C_DOUBLE, &valor, sizeof(valor), &indicador)))
            return 0.0;
        return indicador == SQL_NULL_DATA ? 0.0 : valor;
    }

    bool leerBooleano(SQLHSTMT stmt, SQLUSMALLINT columna) {
        SQLCHAR valor = 0;
        SQLLEN indicador = 0;
        if (!SQL_SUCCEEDED(SQLGetData(stmt, columna, SQL_C_BIT, &valor, sizeof(valor), &indicador)))
            return false;
        return indicador != SQL_NULL_DATA && valor != 0;
    }

    string estadoEvento(const string& inicio, const string& fin, const string& hoy) {
        const string i = fechaCorta(inicio);
        const string f = fechaCorta(fin);
        if (!i.empty() && i > hoy)
            return "Próximo";
        if (!f.empty() && f < hoy)
            return "Finalizado";
        return "En curso";
    }

} // namespace

ValorReporte ValorReporte::deTexto(const string& valor) {
    ValorReporte v;
    v.texto = valor;
    v.esNumero = false;
    return v;
}

ValorReporte ValorReporte::deNumero(double valor) {
    ValorReporte v;
    v.numero = valor;
    v.esNumero = true;
    return v;
}

ReporteDatabase::ReporteDatabase(string connectionString)
    : connStr_(std::move(connectionString)) {
}

vector<ReporteInfo> ReporteDatabase::catalogo() const {
    vector<ReporteInfo> lista;
    lista.push_back({
        "basico", "Básico", "Ocupación y asistencia por charla",
        "Ajustar cupos, salas y reprogramar charlas con baja convocatoria.",
        "Filtra por fecha de inscripción, evento y ponente."
    });
    lista.push_back({
        "intermedio", "Intermedio", "Rendimiento de eventos",
        "Decidir qué eventos repetir, mantener o suspender según asistencia y certificación.",
        "El rango se aplica a los eventos que se solapan con él."
    });
    lista.push_back({
        "avanzado", "Avanzado", "Trazabilidad de certificación",
        "Auditar pendientes de emisión y certificados sin asistencia registrada.",
        "La fecha considerada es la emisión si existe certificado; si no, la inscripción."
    });
    return lista;
}

ResultadoReporte ReporteDatabase::ejecutar(const string& id, const FiltrosReporte& filtros) const {
    if (id == "basico")
        return ocupacionAsistencia(filtros);
    if (id == "intermedio")
        return rendimientoEventos(filtros);
    if (id == "avanzado")
        return trazabilidadCertificacion(filtros);
    throw runtime_error("Reporte desconocido: " + id);
}

// ---------------------------------------------------------------------------
// BÁSICO: ocupación y asistencia por charla
// Rango aplicado a Inscripciones.Fecha (fecha de inscripción).
// ---------------------------------------------------------------------------
ResultadoReporte ReporteDatabase::ocupacionAsistencia(const FiltrosReporte& filtros) const {
    Conexion con(connStr_);

    const string sql =
        "SELECT c.Id, c.Titulo, e.Nombre, c.Sala, c.Cupo, "
        "COUNT(i.Id), SUM(CASE WHEN i.Asistio = 1 THEN 1 ELSE 0 END) "
        "FROM Charlas AS c "
        "INNER JOIN Eventos AS e ON e.Id = c.EventoId "
        "LEFT JOIN Inscripciones AS i ON i.CharlaId = c.Id "
        "AND (? IS NULL OR CAST(i.Fecha AS date) >= ?) "
        "AND (? IS NULL OR CAST(i.Fecha AS date) <= ?) "
        "WHERE (? IS NULL OR c.EventoId = ?) "
        "AND (? IS NULL OR c.PonenteId = ?) "
        "GROUP BY c.Id, c.Titulo, e.Nombre, c.Sala, c.Cupo "
        "ORDER BY e.Nombre, c.Titulo";

    const wstring wDesde = aWide(filtros.desde);
    const wstring wHasta = aWide(filtros.hasta);
    SQLLEN indDesde1 = 0, indDesde2 = 0, indHasta1 = 0, indHasta2 = 0;
    bindTextoOpcional(con.stmt, 1, wDesde, indDesde1, 10);
    bindTextoOpcional(con.stmt, 2, wDesde, indDesde2, 10);
    bindTextoOpcional(con.stmt, 3, wHasta, indHasta1, 10);
    bindTextoOpcional(con.stmt, 4, wHasta, indHasta2, 10);

    SQLINTEGER evento1 = filtros.eventoId, evento2 = filtros.eventoId;
    SQLINTEGER ponente1 = filtros.ponenteId, ponente2 = filtros.ponenteId;
    SQLLEN indEvento1 = 0, indEvento2 = 0, indPonente1 = 0, indPonente2 = 0;
    bindEnteroOpcional(con.stmt, 5, evento1, indEvento1);
    bindEnteroOpcional(con.stmt, 6, evento2, indEvento2);
    bindEnteroOpcional(con.stmt, 7, ponente1, indPonente1);
    bindEnteroOpcional(con.stmt, 8, ponente2, indPonente2);

    if (!SQL_SUCCEEDED(::ejecutar(con.stmt, sql)))
        throw runtime_error("Error al generar el reporte de ocupación y asistencia.");

    ResultadoReporte resultado;
    resultado.reporte = "basico";
    resultado.titulo = "Ocupación y asistencia por charla";
    resultado.finalidad = "Ajustar cupos, salas y reprogramar charlas con baja convocatoria.";
    resultado.generadoEn = ahoraISO();
    resultado.columnas = {
        {"charla", "Charla", "texto"},
        {"evento", "Evento", "texto"},
        {"sala", "Sala", "texto"},
        {"cupo", "Cupo", "numero"},
        {"inscritos", "Inscritos", "numero"},
        {"asistieron", "Asistieron", "numero"},
        {"ocupacion", "Ocupación %", "porcentaje"},
        {"asistencia", "Asistencia %", "porcentaje"}
    };

    double totalCupo = 0.0, totalInscritos = 0.0, totalAsistieron = 0.0;
    double sumaOcupacion = 0.0;
    size_t charlas = 0;

    while (true) {
        const SQLRETURN ret = SQLFetch(con.stmt);
        if (ret == SQL_NO_DATA)
            break;
        if (!SQL_SUCCEEDED(ret))
            throw runtime_error("Error al leer el reporte de ocupación y asistencia.");

        leerNumero(con.stmt, 1); // Id; se lee para respetar el orden de columnas.
        const string titulo = leerTexto(con.stmt, 2);
        const string evento = leerTexto(con.stmt, 3);
        const string sala = leerTexto(con.stmt, 4);
        const double cupo = leerNumero(con.stmt, 5);
        const double inscritos = leerNumero(con.stmt, 6);
        const double asistieron = leerNumero(con.stmt, 7);
        const double ocupacion = porcentaje(inscritos, cupo);
        const double asistencia = porcentaje(asistieron, inscritos);

        resultado.filas.push_back({
            texto(titulo), texto(evento), texto(sala), numero(cupo),
            numero(inscritos), numero(asistieron), numero(ocupacion), numero(asistencia)
        });

        totalCupo += cupo;
        totalInscritos += inscritos;
        totalAsistieron += asistieron;
        sumaOcupacion += ocupacion;
        ++charlas;
    }

    resultado.resumen = {
        {"Charlas analizadas", numero(static_cast<double>(charlas))},
        {"Cupo total", numero(totalCupo)},
        {"Inscripciones", numero(totalInscritos)},
        {"Asistencias", numero(totalAsistieron)},
        {"Ocupación media", numero(charlas ? sumaOcupacion / static_cast<double>(charlas) : 0.0)},
        {"Asistencia global", numero(porcentaje(totalAsistieron, totalInscritos))}
    };
    return resultado;
}

// ---------------------------------------------------------------------------
// INTERMEDIO: rendimiento de eventos
// Rango aplicado a la intersección entre [FechaInicio, FechaFin] y [desde, hasta].
// ---------------------------------------------------------------------------
ResultadoReporte ReporteDatabase::rendimientoEventos(const FiltrosReporte& filtros) const {
    Conexion con(connStr_);

    const string sql =
        "SELECT e.Id, e.Nombre, e.FechaInicio, e.FechaFin, "
        "COUNT(DISTINCT c.Id), COUNT(i.Id), "
        "SUM(CASE WHEN i.Asistio = 1 THEN 1 ELSE 0 END), "
        "COUNT(DISTINCT ce.Id) "
        "FROM Eventos AS e "
        "LEFT JOIN Charlas AS c ON c.EventoId = e.Id "
        "LEFT JOIN Inscripciones AS i ON i.CharlaId = c.Id "
        "LEFT JOIN Certificados AS ce ON ce.InscripcionId = i.Id "
        "WHERE (? IS NULL OR CAST(e.FechaInicio AS date) <= ?) "
        "AND (? IS NULL OR CAST(e.FechaFin AS date) >= ?) "
        "AND (? IS NULL OR e.Id = ?) "
        "GROUP BY e.Id, e.Nombre, e.FechaInicio, e.FechaFin "
        "ORDER BY e.FechaInicio, e.Nombre";

    const wstring wDesde = aWide(filtros.desde);
    const wstring wHasta = aWide(filtros.hasta);
    SQLLEN indHasta1 = 0, indHasta2 = 0, indDesde1 = 0, indDesde2 = 0;
    bindTextoOpcional(con.stmt, 1, wHasta, indHasta1, 10);
    bindTextoOpcional(con.stmt, 2, wHasta, indHasta2, 10);
    bindTextoOpcional(con.stmt, 3, wDesde, indDesde1, 10);
    bindTextoOpcional(con.stmt, 4, wDesde, indDesde2, 10);

    SQLINTEGER evento1 = filtros.eventoId, evento2 = filtros.eventoId;
    SQLLEN indEvento1 = 0, indEvento2 = 0;
    bindEnteroOpcional(con.stmt, 5, evento1, indEvento1);
    bindEnteroOpcional(con.stmt, 6, evento2, indEvento2);

    if (!SQL_SUCCEEDED(::ejecutar(con.stmt, sql)))
        throw runtime_error("Error al generar el reporte de rendimiento de eventos.");

    ResultadoReporte resultado;
    resultado.reporte = "intermedio";
    resultado.titulo = "Rendimiento de eventos";
    resultado.finalidad = "Decidir qué eventos repetir, mantener o suspender según asistencia y certificación.";
    resultado.generadoEn = ahoraISO();
    resultado.columnas = {
        {"evento", "Evento", "texto"},
        {"inicio", "Inicio", "texto"},
        {"fin", "Fin", "texto"},
        {"estado", "Estado", "texto"},
        {"charlas", "Charlas", "numero"},
        {"inscritos", "Inscritos", "numero"},
        {"asistieron", "Asistieron", "numero"},
        {"asistencia", "Asistencia %", "porcentaje"},
        {"certificados", "Certificados", "numero"},
        {"sugerencia", "Sugerencia", "texto"}
    };

    const string hoy = hoyISO();
    double totalCharlas = 0.0, totalInscritos = 0.0, totalAsistieron = 0.0, totalCertificados = 0.0;
    size_t eventos = 0;

    while (true) {
        const SQLRETURN ret = SQLFetch(con.stmt);
        if (ret == SQL_NO_DATA)
            break;
        if (!SQL_SUCCEEDED(ret))
            throw runtime_error("Error al leer el reporte de rendimiento de eventos.");

        leerNumero(con.stmt, 1); // Id.
        const string nombre = leerTexto(con.stmt, 2);
        const string inicio = fechaCorta(leerTexto(con.stmt, 3));
        const string fin = fechaCorta(leerTexto(con.stmt, 4));
        const double charlas = leerNumero(con.stmt, 5);
        const double inscritos = leerNumero(con.stmt, 6);
        const double asistieron = leerNumero(con.stmt, 7);
        const double certificados = leerNumero(con.stmt, 8);

        if (filtros.minInscripciones > 0 && inscritos < filtros.minInscripciones)
            continue;

        const double asistencia = porcentaje(asistieron, inscritos);
        const double certificacion = porcentaje(certificados, asistieron);

        string sugerencia;
        if (inscritos == 0.0)
            sugerencia = "Sin demanda: revisar programación";
        else if (asistencia >= 70.0 && certificacion >= 60.0)
            sugerencia = "Repetir formato";
        else if (asistencia >= 50.0)
            sugerencia = "Mantener con ajustes";
        else
            sugerencia = "Revisar difusión u horario";

        resultado.filas.push_back({
            texto(nombre), texto(inicio), texto(fin),
            texto(estadoEvento(inicio, fin, hoy)), numero(charlas),
            numero(inscritos), numero(asistieron), numero(asistencia),
            numero(certificados), texto(sugerencia)
        });

        totalCharlas += charlas;
        totalInscritos += inscritos;
        totalAsistieron += asistieron;
        totalCertificados += certificados;
        ++eventos;
    }

    resultado.resumen = {
        {"Eventos analizados", numero(static_cast<double>(eventos))},
        {"Charlas", numero(totalCharlas)},
        {"Inscripciones", numero(totalInscritos)},
        {"Asistencia global", numero(porcentaje(totalAsistieron, totalInscritos))},
        {"Certificados", numero(totalCertificados)},
        {"Certificación sobre asistencia", numero(porcentaje(totalCertificados, totalAsistieron))}
    };
    return resultado;
}

// ---------------------------------------------------------------------------
// AVANZADO: trazabilidad de certificación
// Rango aplicado a FechaEmision si hay certificado; si no, a Inscripciones.Fecha.
// ---------------------------------------------------------------------------
ResultadoReporte ReporteDatabase::trazabilidadCertificacion(const FiltrosReporte& filtros) const {
    Conexion con(connStr_);

    const string sql =
        "SELECT i.Id, a.Nombre, a.Correo, e.Nombre, c.Titulo, i.Fecha, i.Asistio, "
        "ce.Codigo, ce.FechaEmision "
        "FROM Inscripciones AS i "
        "INNER JOIN Asistentes AS a ON a.Id = i.AsistenteId "
        "INNER JOIN Charlas AS c ON c.Id = i.CharlaId "
        "INNER JOIN Eventos AS e ON e.Id = c.EventoId "
        "LEFT JOIN Certificados AS ce ON ce.InscripcionId = i.Id "
        "WHERE (? IS NULL OR e.Id = ?) "
        "AND (? IS NULL OR CAST(COALESCE(ce.FechaEmision, i.Fecha) AS date) >= ?) "
        "AND (? IS NULL OR CAST(COALESCE(ce.FechaEmision, i.Fecha) AS date) <= ?) "
        "ORDER BY e.Nombre, c.Titulo, a.Nombre";

    SQLINTEGER evento1 = filtros.eventoId, evento2 = filtros.eventoId;
    SQLLEN indEvento1 = 0, indEvento2 = 0;
    bindEnteroOpcional(con.stmt, 1, evento1, indEvento1);
    bindEnteroOpcional(con.stmt, 2, evento2, indEvento2);

    const wstring wDesde = aWide(filtros.desde);
    const wstring wHasta = aWide(filtros.hasta);
    SQLLEN indDesde1 = 0, indDesde2 = 0, indHasta1 = 0, indHasta2 = 0;
    bindTextoOpcional(con.stmt, 3, wDesde, indDesde1, 10);
    bindTextoOpcional(con.stmt, 4, wDesde, indDesde2, 10);
    bindTextoOpcional(con.stmt, 5, wHasta, indHasta1, 10);
    bindTextoOpcional(con.stmt, 6, wHasta, indHasta2, 10);

    if (!SQL_SUCCEEDED(::ejecutar(con.stmt, sql)))
        throw runtime_error("Error al generar el reporte de trazabilidad de certificación.");

    ResultadoReporte resultado;
    resultado.reporte = "avanzado";
    resultado.titulo = "Trazabilidad de certificación";
    resultado.finalidad = "Auditar pendientes de emisión y certificados sin asistencia registrada.";
    resultado.generadoEn = ahoraISO();
    resultado.columnas = {
        {"asistente", "Asistente", "texto"},
        {"correo", "Correo", "texto"},
        {"evento", "Evento", "texto"},
        {"charla", "Charla", "texto"},
        {"fechaBase", "Fecha considerada", "texto"},
        {"asistencia", "Asistencia", "texto"},
        {"certificado", "Certificado", "texto"},
        {"fechaEmision", "Fecha emisión", "texto"},
        {"estado", "Estado", "texto"}
    };

    double emitidos = 0.0, pendientes = 0.0, sinAsistencia = 0.0, inconsistencias = 0.0;
    size_t registros = 0;

    while (true) {
        const SQLRETURN ret = SQLFetch(con.stmt);
        if (ret == SQL_NO_DATA)
            break;
        if (!SQL_SUCCEEDED(ret))
            throw runtime_error("Error al leer el reporte de trazabilidad de certificación.");

        leerNumero(con.stmt, 1); // InscripciónId.
        const string nombre = leerTexto(con.stmt, 2);
        const string correo = leerTexto(con.stmt, 3);
        const string evento = leerTexto(con.stmt, 4);
        const string charla = leerTexto(con.stmt, 5);
        const string fechaInscripcion = fechaCorta(leerTexto(con.stmt, 6));
        const bool asistio = leerBooleano(con.stmt, 7);
        const string codigo = leerTexto(con.stmt, 8);
        const string fechaEmision = fechaCorta(leerTexto(con.stmt, 9));

        const bool tieneCertificado = !codigo.empty();
        const string fechaBase = tieneCertificado ? fechaEmision : fechaInscripcion;

        string estado;
        if (tieneCertificado && asistio) {
            estado = "Certificado";
            ++emitidos;
        } else if (tieneCertificado && !asistio) {
            estado = "Inconsistente";
            ++inconsistencias;
        } else if (asistio) {
            estado = "Pendiente de emisión";
            ++pendientes;
        } else {
            estado = "Sin asistencia";
            ++sinAsistencia;
        }

        if (filtros.soloPendientes && estado != "Pendiente de emisión")
            continue;
        if (filtros.soloInconsistencias && estado != "Inconsistente")
            continue;

        resultado.filas.push_back({
            texto(nombre), texto(correo), texto(evento), texto(charla),
            texto(fechaBase), texto(asistio ? "Sí" : "No"),
            texto(tieneCertificado ? codigo : "—"),
            texto(tieneCertificado ? fechaEmision : "—"), texto(estado)
        });
        ++registros;
    }

    resultado.resumen = {
        {"Registros analizados", numero(static_cast<double>(registros))},
        {"Certificados emitidos", numero(emitidos)},
        {"Pendientes de emisión", numero(pendientes)},
        {"Sin asistencia", numero(sinAsistencia)},
        {"Inconsistencias", numero(inconsistencias)},
        {"Tasa de certificación", numero(porcentaje(emitidos, emitidos + pendientes + inconsistencias))}
    };
    return resultado;
}
