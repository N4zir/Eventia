#include "ApiReportes.h"
#include <algorithm>
#include <cctype>
#include <exception>
#include <vector>

using namespace std;
using json = nlohmann::json;

namespace {

    // Lee un parámetro de la URL; si no existe devuelve cadena vacía
    string param(const crow::request& req, const string& nombre) {
        const char* v = req.url_params.get(nombre);
        return v ? string(v) : string();
    }

    bool esEntero(const string& s) {
        if (s.empty()) return false;
        for (char c : s)
            if (!isdigit(static_cast<unsigned char>(c))) return false;
        return true;
    }

    bool esDecimal(const string& s) {
        if (s.empty()) return false;
        bool punto = false;
        for (char c : s) {
            if (c == '.') { if (punto) return false; punto = true; }
            else if (!isdigit(static_cast<unsigned char>(c))) return false;
        }
        return true;
    }

    // Formato yyyy-mm-dd
    bool esFecha(const string& f) {
        if (f.size() != 10) return false;
        for (size_t i = 0; i < f.size(); ++i) {
            if (i == 4 || i == 7) { if (f[i] != '-') return false; }
            else if (!isdigit(static_cast<unsigned char>(f[i]))) return false;
        }
        return true;
    }

} // namespace

ApiReportes::ApiReportes(const string& connStr)
    : db_(connStr) {
}

void ApiReportes::registrarRutas(crow::App<crow::CORSHandler>& app) {
    CROW_ROUTE(app, "/reportes/clientes-vehiculos").methods("GET"_method)([this]() {
        return reporteClientesVehiculos();
        });
    CROW_ROUTE(app, "/reportes/servicios-vendidos").methods("GET"_method)([this](const crow::request& req) {
        return reporteServiciosVendidos(req);
        });
    CROW_ROUTE(app, "/reportes/facturacion").methods("GET"_method)([this](const crow::request& req) {
        return reporteFacturacion(req);
        });
}

// BÁSICO: GET /reportes/clientes-vehiculos
crow::response ApiReportes::reporteClientesVehiculos() {
    try {
        json arr = json::array();
        for (const auto& f : db_.clientesVehiculos()) {
            arr.push_back(json{
                {"clienteId", f.clienteId}, {"cliente", f.cliente}, {"telefono", f.telefono},
                {"placa", f.placa}, {"marca", f.marca}, {"modelo", f.modelo}, {"anio", f.anio}
                });
        }
        return respuestaJson(200, arr);
    }
    catch (const exception& e) {
        return respuestaJson(500, { {"error", e.what()} });
    }
}

// INTERMEDIO: GET /reportes/servicios-vendidos?desde=&hasta=&servicioId=
crow::response ApiReportes::reporteServiciosVendidos(const crow::request& req) {
    try {
        FiltrosServicios f;
        f.desde = param(req, "desde");
        f.hasta = param(req, "hasta");
        f.servicioId = param(req, "servicioId");

        if (!f.desde.empty() && !esFecha(f.desde)) return respuestaJson(400, { {"error", "La fecha inicial debe tener formato yyyy-mm-dd."} });
        if (!f.hasta.empty() && !esFecha(f.hasta)) return respuestaJson(400, { {"error", "La fecha final debe tener formato yyyy-mm-dd."} });
        if (!f.desde.empty() && !f.hasta.empty() && f.desde > f.hasta)
            return respuestaJson(400, { {"error", "La fecha inicial no puede ser posterior a la final."} });
        if (!f.servicioId.empty() && !esEntero(f.servicioId)) return respuestaJson(400, { {"error", "El servicio no es valido."} });

        json arr = json::array();
        for (const auto& s : db_.serviciosVendidos(f)) {
            arr.push_back(json{
                {"servicioId", s.servicioId}, {"servicio", s.servicio}, {"ordenes", s.ordenes},
                {"cantidad", s.cantidad}, {"ingreso", s.ingreso}
                });
        }
        return respuestaJson(200, arr);
    }
    catch (const exception& e) {
        return respuestaJson(500, { {"error", e.what()} });
    }
}

// AVANZADO: GET /reportes/facturacion?desde=&hasta=&estado=&mecanicoId=&clienteId=&montoMin=&montoMax=
// Devuelve el detalle y un resumen estadístico calculado en el servidor.
crow::response ApiReportes::reporteFacturacion(const crow::request& req) {
    try {
        FiltrosFactura f;
        f.desde = param(req, "desde");
        f.hasta = param(req, "hasta");
        f.estado = param(req, "estado");
        f.mecanicoId = param(req, "mecanicoId");
        f.clienteId = param(req, "clienteId");
        f.montoMin = param(req, "montoMin");
        f.montoMax = param(req, "montoMax");

        const vector<string> estados = { "Pendiente", "En proceso", "Terminada", "Entregada" };

        if (!f.desde.empty() && !esFecha(f.desde)) return respuestaJson(400, { {"error", "La fecha inicial debe tener formato yyyy-mm-dd."} });
        if (!f.hasta.empty() && !esFecha(f.hasta)) return respuestaJson(400, { {"error", "La fecha final debe tener formato yyyy-mm-dd."} });
        if (!f.desde.empty() && !f.hasta.empty() && f.desde > f.hasta)
            return respuestaJson(400, { {"error", "La fecha inicial no puede ser posterior a la final."} });
        if (!f.estado.empty() && find(estados.begin(), estados.end(), f.estado) == estados.end())
            return respuestaJson(400, { {"error", "El estado no es valido."} });
        if (!f.mecanicoId.empty() && !esEntero(f.mecanicoId)) return respuestaJson(400, { {"error", "El mecanico no es valido."} });
        if (!f.clienteId.empty() && !esEntero(f.clienteId))   return respuestaJson(400, { {"error", "El cliente no es valido."} });
        if (!f.montoMin.empty() && !esDecimal(f.montoMin)) return respuestaJson(400, { {"error", "El monto minimo no es valido."} });
        if (!f.montoMax.empty() && !esDecimal(f.montoMax)) return respuestaJson(400, { {"error", "El monto maximo no es valido."} });
        if (!f.montoMin.empty() && !f.montoMax.empty() && stod(f.montoMin) > stod(f.montoMax))
            return respuestaJson(400, { {"error", "El monto minimo no puede ser mayor que el maximo."} });

        // Detalle y estadísticas en una sola pasada
        auto filas = db_.facturacion(f);
        double total = 0, minimo = 0, maximo = 0;
        json detalle = json::array();

        for (size_t i = 0; i < filas.size(); ++i) {
            const auto& x = filas[i];
            total += x.monto;
            if (i == 0 || x.monto < minimo) minimo = x.monto;
            if (i == 0 || x.monto > maximo) maximo = x.monto;

            detalle.push_back(json{
                {"id", x.id}, {"ordenId", x.ordenId}, {"fecha", x.fecha}, {"cliente", x.cliente},
                {"placa", x.placa}, {"mecanico", x.mecanico}, {"estadoOrden", x.estadoOrden},
                {"monto", x.monto}
                });
        }

        double promedio = filas.empty() ? 0 : total / static_cast<double>(filas.size());
        json resumen = {
            {"cantidad", static_cast<int>(filas.size())},
            {"total", total}, {"promedio", promedio}, {"minimo", minimo}, {"maximo", maximo}
        };

        return respuestaJson(200, json{ {"resumen", resumen}, {"detalle", detalle} });
    }
    catch (const exception& e) {
        return respuestaJson(500, { {"error", e.what()} });
    }
}

crow::response ApiReportes::respuestaJson(int status, const json& body) {
    crow::response res(status,
        body.dump(-1, ' ', false, json::error_handler_t::replace));
    res.set_header("Content-Type", "application/json; charset=utf-8");
    return res;
}