#pragma once
#include <string>

// Representa un registro de la tabla Inscripciones.
// AsistenteId y CharlaId son claves foraneas como enteros.
// Los nombres se obtienen mediante JOIN con Asistentes y Charlas.
struct Inscripcion {
    int id = 0;
    int asistenteId = 0;
    std::string asistenteNombre;
    int charlaId = 0;
    std::string charlaTitulo;
    std::string fecha;
    bool asistio = false;
};
