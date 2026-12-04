#pragma once
#define _CRT_SECURE_NO_WARNINGS
#include "crow.h"
#include "crow/middlewares/cors.h"
#include <nlohmann/json.hpp>
#include "ReporteDatabase.h"
#include <string>

// API de solo lectura para los reportes del panel.
class ApiReportes {
public:
    explicit ApiReportes(const std::string& connStr);

    void registrarRutas(crow::App<crow::CORSHandler>& app);

private:
    crow::response catalogo();
    crow::response reporteInscripciones(const crow::request& req);
    crow::response reporteEventos(const crow::request& req);
    crow::response reporteCertificados(const crow::request& req);
    crow::response generar(const crow::request& req, const std::string& id);

    static crow::response respuestaJson(int status, const nlohmann::json& body);

    ReporteDatabase db_;
};
