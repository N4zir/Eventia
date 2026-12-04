#include "ApiReportes.h"
#include <chrono>
#include <ctime>
#include <exception>
#include <iomanip>
#include <set>
#include <sstream>
#include <string>
#include <vector>

using namespace std;
using json = nlohmann::json;

namespace {

    // Lee un parámetro de la URL; si no existe devuelve cadena vacía.
    string param(const crow::request& req, const string& nombre) {
        const char* valor = req.url_params.get(nombre);
        return valor ? string(valor) : string();
    }

    int paramEntero(const crow::request& req, const string& nombre) {
        const string valor = param(req, nombre);
        if (valor.empty())
            return 0;
        try {
            return stoi(valor);
        }
        catch (...) {
            return -1;
        }
    }

    bool paramBooleano(const crow::request& req, const string& nombre) {
        const string valor = param(req, nombre);
        return valor == "1" || valor == "true" || valor == "True" || valor == "on";
    }

    // Formato yyyy-mm-dd.
    bool esFechaValida(const string& valor) {
        if (valor.empty())
            return true;
        if (valor.size() != 10 || valor[4] != '-' || valor[7] != '-')
            return false;
        for (size_t i = 0; i < valor.size(); ++i) {
            if (i == 4 || i == 7)
                continue;
            if (valor[i] < '0' || valor[i] > '9')
                return false;
        }
        return true;
    }

    FiltrosReporte leerFiltros(const crow::request& req) {
        FiltrosReporte filtros;
        filtros.desde = param(req, "desde");
        filtros.hasta = param(req, "hasta");
        filtros.eventoId = paramEntero(req, "eventoId");
        filtros.ponenteId = paramEntero(req, "ponenteId");
        filtros.soloAsistieron = paramBooleano(req, "soloAsistieron");
        return filtros;
    }

    string validarFiltros(const FiltrosReporte& filtros) {
        if (!esFechaValida(filtros.desde))
            return "El filtro 'desde' debe tener formato YYYY-MM-DD.";
        if (!esFechaValida(filtros.hasta))
            return "El filtro 'hasta' debe tener formato YYYY-MM-DD.";
        if (!filtros.desde.empty() && !filtros.hasta.empty() && filtros.desde > filtros.hasta)
            return "'desde' no puede ser posterior a 'hasta'.";
        if (filtros.eventoId < 0 || filtros.ponenteId < 0)
            return "Los filtros numéricos no pueden ser negativos.";
        return "";
    }

    string ahoraISO() {
        const auto ahora = chrono::system_clock::to_time_t(chrono::system_clock::now());
        tm tiempo{};
        localtime_s(&tiempo, &ahora);
        ostringstream salida;
        salida << put_time(&tiempo, "%Y-%m-%dT%H:%M:%S");
        return salida.str();
    }

    json filtrosAJson(const FiltrosReporte& filtros) {
        return {
            {"desde", filtros.desde},
            {"hasta", filtros.hasta},
            {"eventoId", filtros.eventoId},
            {"ponenteId", filtros.ponenteId},
            {"soloAsistieron", filtros.soloAsistieron}
        };
    }

    json columna(const string& clave, const string& titulo, const string& tipo) {
        return json{ {"clave", clave}, {"titulo", titulo}, {"tipo", tipo} };
    }

    json indicador(const string& etiqueta, const json& valor) {
        return json{ {"etiqueta", etiqueta}, {"valor", valor} };
    }

    double porcentaje(int parte, int total) {
        return total > 0 ? parte * 100.0 / total : 0.0;
    }

    json respuestaReporte(const string& id, const string& titulo, const string& finalidad,
        const json& columnas, const json& filas, const json& resumen,
        const FiltrosReporte& filtros) {
        return {
            {"reporte", id},
            {"titulo", titulo},
            {"finalidad", finalidad},
            {"filtrosAplicados", filtrosAJson(filtros)},
            {"generadoEn", ahoraISO()},
            {"columnas", columnas},
            {"filas", filas},
            {"resumen", resumen}
        };
    }

} // namespace

ApiReportes::ApiReportes(const string& connStr)
    : db_(connStr) {
}

void ApiReportes::registrarRutas(crow::App<crow::CORSHandler>& app) {
    CROW_ROUTE(app, "/reportes/catalogo").methods("GET"_method)
        ([this]() { return catalogo(); });

    CROW_ROUTE(app, "/reportes/<string>").methods("GET"_method)
        ([this](const crow::request& req, string id) { return generar(req, id); });
}

// GET /reportes/catalogo
crow::response ApiReportes::catalogo() {
    try {
        json lista = json::array();
        lista.push_back({
            {"id", "inscripciones"}, {"nivel", "Básico"}, {"titulo", "Inscripciones registradas"},
            {"finalidad", "Revisar las inscripciones por evento, fecha y estado de asistencia."},
            {"descripcion", "Filtra por evento, rango de fechas y asistencia."}
        });
        lista.push_back({
            {"id", "eventos"}, {"nivel", "Intermedio"}, {"titulo", "Resumen por evento"},
            {"finalidad", "Ver la participación global de cada evento y su porcentaje de asistencia."},
            {"descripcion", "Filtra por evento y rango de fechas."}
        });
        lista.push_back({
            {"id", "certificados"}, {"nivel", "Intermedio"}, {"titulo", "Certificados emitidos"},
            {"finalidad", "Consultar los certificados emitidos con su asistente, evento y fecha."},
            {"descripcion", "Filtra por evento y rango de fechas de emisión."}
        });
        return respuestaJson(200, lista);
    }
    catch (const exception& e) {
        return respuestaJson(500, { {"error", e.what()} });
    }
}

// BÁSICO: GET /reportes/inscripciones?eventoId=&desde=&hasta=&soloAsistieron=
crow::response ApiReportes::reporteInscripciones(const crow::request& req) {
    try {
        FiltrosReporte f = leerFiltros(req);
        const string error = validarFiltros(f);
        if (!error.empty()) return respuestaJson(400, { {"error", error} });

        const auto filasDb = db_.inscripciones(f);

        json filas = json::array();
        int asistieron = 0;

        for (const auto& x : filasDb) {
            filas.push_back({
                {"asistente", x.asistente}, {"evento", x.evento}, {"charla", x.charla},
                {"fecha", x.fecha}, {"asistio", x.asistio ? "Sí" : "No"}
            });
            if (x.asistio) ++asistieron;
        }

        const int total = static_cast<int>(filasDb.size());

        json columnas = json::array({
            columna("asistente", "Asistente", "texto"),
            columna("evento", "Evento", "texto"),
            columna("charla", "Charla", "texto"),
            columna("fecha", "Fecha", "texto"),
            columna("asistio", "Asistió", "texto")
            });

        json resumen = json::array({
            indicador("Inscripciones", total),
            indicador("Asistieron", asistieron),
            indicador("No asistieron", total - asistieron),
            indicador("Asistencia global", porcentaje(asistieron, total))
            });

        return respuestaJson(200, respuestaReporte("inscripciones", "Inscripciones registradas",
            "Revisar las inscripciones por evento, fecha y estado de asistencia.",
            columnas, filas, resumen, f));
    }
    catch (const exception& e) {
        return respuestaJson(500, { {"error", e.what()} });
    }
}

// INTERMEDIO: GET /reportes/eventos?eventoId=&desde=&hasta=
crow::response ApiReportes::reporteEventos(const crow::request& req) {
    try {
        FiltrosReporte f = leerFiltros(req);
        const string error = validarFiltros(f);
        if (!error.empty()) return respuestaJson(400, { {"error", error} });

        const auto filasDb = db_.resumenEventos(f);

        json filas = json::array();
        int totalCharlas = 0, totalInscritos = 0, totalAsistentes = 0;

        for (const auto& x : filasDb) {
            filas.push_back({
                {"evento", x.evento}, {"inicio", x.inicio}, {"fin", x.fin},
                {"charlas", x.charlas}, {"inscritos", x.inscritos},
                {"asistentes", x.asistentes},
                {"asistencia", porcentaje(x.asistentes, x.inscritos)}
            });

            totalCharlas += x.charlas;
            totalInscritos += x.inscritos;
            totalAsistentes += x.asistentes;
        }

        json columnas = json::array({
            columna("evento", "Evento", "texto"),
            columna("inicio", "Inicio", "texto"),
            columna("fin", "Fin", "texto"),
            columna("charlas", "Charlas", "numero"),
            columna("inscritos", "Inscritos", "numero"),
            columna("asistentes", "Asistentes", "numero"),
            columna("asistencia", "Asistencia %", "porcentaje")
            });

        json resumen = json::array({
            indicador("Eventos", static_cast<int>(filasDb.size())),
            indicador("Charlas", totalCharlas),
            indicador("Inscripciones", totalInscritos),
            indicador("Asistentes", totalAsistentes),
            indicador("Asistencia global", porcentaje(totalAsistentes, totalInscritos))
            });

        return respuestaJson(200, respuestaReporte("eventos", "Resumen por evento",
            "Ver la participación global de cada evento y su porcentaje de asistencia.",
            columnas, filas, resumen, f));
    }
    catch (const exception& e) {
        return respuestaJson(500, { {"error", e.what()} });
    }
}

// INTERMEDIO: GET /reportes/certificados?eventoId=&desde=&hasta=
crow::response ApiReportes::reporteCertificados(const crow::request& req) {
    try {
        FiltrosReporte f = leerFiltros(req);
        const string error = validarFiltros(f);
        if (!error.empty()) return respuestaJson(400, { {"error", error} });

        const auto filasDb = db_.certificadosEmitidos(f);

        json filas = json::array();
        set<int> asistentes, eventos;
        string ultimaEmision;

        for (const auto& x : filasDb) {
            filas.push_back({
                {"asistente", x.asistente}, {"correo", x.correo}, {"evento", x.evento},
                {"charla", x.charla}, {"codigo", x.codigo.empty() ? "—" : x.codigo},
                {"fechaEmision", x.fechaEmision.empty() ? "—" : x.fechaEmision}
            });

            asistentes.insert(x.asistenteId);
            eventos.insert(x.eventoId);
            if (x.fechaEmision > ultimaEmision)
                ultimaEmision = x.fechaEmision;
        }

        json columnas = json::array({
            columna("asistente", "Asistente", "texto"),
            columna("correo", "Correo", "texto"),
            columna("evento", "Evento", "texto"),
            columna("charla", "Charla", "texto"),
            columna("codigo", "Código", "texto"),
            columna("fechaEmision", "Fecha emisión", "texto")
            });

        json resumen = json::array({
            indicador("Certificados", static_cast<int>(filasDb.size())),
            indicador("Asistentes", static_cast<int>(asistentes.size())),
            indicador("Eventos", static_cast<int>(eventos.size())),
            indicador("Última emisión", ultimaEmision.empty() ? "—" : ultimaEmision)
            });

        return respuestaJson(200, respuestaReporte("certificados", "Certificados emitidos",
            "Consultar los certificados emitidos con su asistente, evento y fecha.",
            columnas, filas, resumen, f));
    }
    catch (const exception& e) {
        return respuestaJson(500, { {"error", e.what()} });
    }
}

// GET /reportes/{inscripciones|eventos|certificados}
crow::response ApiReportes::generar(const crow::request& req, const string& id) {
    if (id == "inscripciones") return reporteInscripciones(req);
    if (id == "eventos") return reporteEventos(req);
    if (id == "certificados") return reporteCertificados(req);
    return respuestaJson(404, { {"error", "Reporte no encontrado."} });
}

crow::response ApiReportes::respuestaJson(int status, const json& body) {
    crow::response res(status,
        body.dump(-1, ' ', false, json::error_handler_t::replace));
    res.set_header("Content-Type", "application/json; charset=utf-8");
    return res;
}
