#pragma once
#include <string>

// Filas de los reportes
struct FilaClienteVehiculo {
    int clienteId = 0;
    std::string cliente, telefono, placa, marca, modelo;
    int anio = 0;
};

struct FilaServicioVendido {
    int servicioId = 0;
    std::string servicio;
    int ordenes = 0;      // Órdenes distintas en las que aparece
    int cantidad = 0;     // Suma de cantidades
    double ingreso = 0;   // Suma de cantidad * precio aplicado
};

struct FilaFactura {
    int id = 0;
    int ordenId = 0;
    std::string fecha, cliente, placa, mecanico, estadoOrden;
    double monto = 0;
};

// Filtros (vacío = no se aplica)
struct FiltrosServicios {
    std::string desde, hasta, servicioId;
};

struct FiltrosFactura {
    std::string desde, hasta, estado, mecanicoId, clienteId, montoMin, montoMax;
};
