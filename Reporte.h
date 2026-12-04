#pragma once
#include <string>

// Filas de los reportes.
struct FilaInscripcion {
    int id = 0;
    std::string asistente, evento, charla, fecha;
    bool asistio = false;
};

struct FilaEventoResumen {
    int eventoId = 0;
    std::string evento, inicio, fin;
    int charlas = 0;
    int inscritos = 0;
    int asistentes = 0;
};

struct FilaCertificado {
    int id = 0;
    int asistenteId = 0;
    int eventoId = 0;
    std::string asistente, correo, evento, charla, codigo, fechaEmision;
};

// Filtros compartidos por los reportes (vacío / 0 / false = no se aplica).
struct FiltrosReporte {
    std::string desde, hasta;
    int eventoId = 0;
    int ponenteId = 0;
    bool soloAsistieron = false;
};
