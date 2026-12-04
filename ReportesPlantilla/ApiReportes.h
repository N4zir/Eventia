#pragma once
#define _CRT_SECURE_NO_WARNINGS
#include "crow.h"
#include "crow/middlewares/cors.h"
#include <nlohmann/json.hpp>
#include "ReporteDatabase.h"
#include <string>

class ApiReportes {
public:
    explicit ApiReportes(const std::string& connStr);

    void registrarRutas(crow::App<crow::CORSHandler>& app);

private:
    crow::response reporteClientesVehiculos();
    crow::response reporteServiciosVendidos(const crow::request& req);
    crow::response reporteFacturacion(const crow::request& req);

    static crow::response respuestaJson(int status, const nlohmann::json& body);

    ReporteDatabase db_;
};
