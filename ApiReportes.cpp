#include "ApiReportes.h"
#include <exception>

using namespace std;
using json = nlohmann::json;

namespace {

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

    string validarFiltros(const FiltrosReporte& filtros) {
        if (!esFechaValida(filtros.desde))
            return "El filtro 'desde' debe tener formato YYYY-MM-DD.";
        if (!esFechaValida(filtros.hasta))
            return "El filtro 'hasta' debe tener formato YYYY-MM-DD.";
        if (!filtros.desde.empty() && !filtros.hasta.empty() && filtros.desde > filtros.hasta)
            return "'desde' no puede ser posterior a 'hasta'.";
        if (filtros.eventoId < 0 || filtros.ponenteId < 0 || filtros.minInscripciones < 0)
            return "Los filtros numéricos no pueden ser negativos.";
        return "";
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
        for (const auto& info : db_.catalogo()) {
            lista.push_back({
                {"id", info.id},
                {"nivel", info.nivel},
                {"titulo", info.titulo},
                {"finalidad", info.finalidad},
                {"descripcion", info.descripcion}
            });
        }
        return respuestaJson(200, lista);
    }
    catch (const exception& e) {
        return respuestaJson(500, {{"error", e.what()}});
    }
}

// GET /reportes/{basico|intermedio|avanzado}?desde=&hasta=&eventoId=&...
crow::response ApiReportes::generar(const crow::request& req, const string& id) {
    if (id != "basico" && id != "intermedio" && id != "avanzado")
        return respuestaJson(404, {{"error", "Reporte no encontrado."}});

    FiltrosReporte filtros;
    filtros.desde = param(req, "desde");
    filtros.hasta = param(req, "hasta");
    filtros.eventoId = paramEntero(req, "eventoId");
    filtros.ponenteId = paramEntero(req, "ponenteId");
    filtros.minInscripciones = paramEntero(req, "minInscripciones");
    filtros.soloPendientes = paramBooleano(req, "soloPendientes");
    filtros.soloInconsistencias = paramBooleano(req, "soloInconsistencias");

    const string error = validarFiltros(filtros);
    if (!error.empty())
        return respuestaJson(400, {{"error", error}});

    try {
        const ResultadoReporte resultado = db_.ejecutar(id, filtros);
        return respuestaJson(200, resultadoAJson(resultado, filtros));
    }
    catch (const exception& e) {
        return respuestaJson(500, {{"error", e.what()}});
    }
}

json ApiReportes::valorAJson(const ValorReporte& valor) {
    if (valor.esNumero)
        return json(valor.numero);
    return json(valor.texto);
}

json ApiReportes::filtrosAJson(const FiltrosReporte& filtros) {
    return {
        {"desde", filtros.desde},
        {"hasta", filtros.hasta},
        {"eventoId", filtros.eventoId},
        {"ponenteId", filtros.ponenteId},
        {"minInscripciones", filtros.minInscripciones},
        {"soloPendientes", filtros.soloPendientes},
        {"soloInconsistencias", filtros.soloInconsistencias}
    };
}

json ApiReportes::resultadoAJson(const ResultadoReporte& resultado,
                                 const FiltrosReporte& filtros) {
    json columnas = json::array();
    for (const auto& columna : resultado.columnas) {
        columnas.push_back({
            {"clave", columna.clave},
            {"titulo", columna.titulo},
            {"tipo", columna.tipo}
        });
    }

    json filas = json::array();
    for (const auto& fila : resultado.filas) {
        json objeto = json::object();
        for (size_t i = 0; i < resultado.columnas.size() && i < fila.size(); ++i)
            objeto[resultado.columnas[i].clave] = valorAJson(fila[i]);
        filas.push_back(objeto);
    }

    json resumen = json::array();
    for (const auto& item : resultado.resumen) {
        resumen.push_back({
            {"etiqueta", item.first},
            {"valor", valorAJson(item.second)}
        });
    }

    return {
        {"reporte", resultado.reporte},
        {"titulo", resultado.titulo},
        {"finalidad", resultado.finalidad},
        {"filtrosAplicados", filtrosAJson(filtros)},
        {"generadoEn", resultado.generadoEn},
        {"columnas", columnas},
        {"filas", filas},
        {"resumen", resumen}
    };
}

crow::response ApiReportes::respuestaJson(int status, const json& body) {
    crow::response res(
        status,
        body.dump(-1, ' ', false, json::error_handler_t::replace)
    );
    res.set_header("Content-Type", "application/json; charset=utf-8");
    return res;
}
