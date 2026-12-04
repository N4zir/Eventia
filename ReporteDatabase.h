#pragma once
#include "Reporte.h"
#include <string>
#include <vector>

// Capa de solo lectura: cada método devuelve las filas tipadas de un reporte.
class ReporteDatabase {
public:
    explicit ReporteDatabase(std::string connectionString);

    std::vector<FilaInscripcion> inscripciones(const FiltrosReporte& filtros) const;
    std::vector<FilaEventoResumen> resumenEventos(const FiltrosReporte& filtros) const;
    std::vector<FilaCertificado> certificadosEmitidos(const FiltrosReporte& filtros) const;

private:
    std::string connStr_;
};
