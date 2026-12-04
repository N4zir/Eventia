#pragma once
#include "Reporte.h"
#include <string>
#include <vector>

class ReporteDatabase {
public:
    explicit ReporteDatabase(std::string connectionString);

    std::vector<FilaClienteVehiculo> clientesVehiculos();
    std::vector<FilaServicioVendido> serviciosVendidos(const FiltrosServicios& f);
    std::vector<FilaFactura> facturacion(const FiltrosFactura& f);

private:
    std::string connStr_;
};
