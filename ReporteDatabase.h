#pragma once
#include <string>
#include <utility>
#include <vector>

// Filtros compartidos por los tres reportes. Los campos no aplicables a un
// reporte concreto se ignoran; 0 / cadena vacía / false significan "sin filtro".
struct FiltrosReporte {
    std::string desde;
    std::string hasta;
    int eventoId = 0;
    int ponenteId = 0;
    int minInscripciones = 0;
    bool soloPendientes = false;
    bool soloInconsistencias = false;
};

struct ColumnaReporte {
    std::string clave;
    std::string titulo;
    std::string tipo; // texto | numero | porcentaje
};

// Una celda puede ser texto o número. El frontend y los exportadores usan
// `esNumero` para decidir el formato y la alineación.
struct ValorReporte {
    std::string texto;
    double numero = 0.0;
    bool esNumero = false;

    static ValorReporte deTexto(const std::string& valor);
    static ValorReporte deNumero(double valor);
};

struct ResultadoReporte {
    std::string reporte;
    std::string titulo;
    std::string finalidad;
    std::string generadoEn;
    std::vector<ColumnaReporte> columnas;
    std::vector<std::vector<ValorReporte>> filas;
    std::vector<std::pair<std::string, ValorReporte>> resumen;
};

struct ReporteInfo {
    std::string id;
    std::string nivel;
    std::string titulo;
    std::string finalidad;
    std::string descripcion;
};

// Capa de solo lectura: solo SELECT sobre las tablas existentes.
class ReporteDatabase {
public:
    explicit ReporteDatabase(std::string connectionString);

    std::vector<ReporteInfo> catalogo() const;
    ResultadoReporte ejecutar(const std::string& id, const FiltrosReporte& filtros) const;

private:
    ResultadoReporte ocupacionAsistencia(const FiltrosReporte& filtros) const;
    ResultadoReporte rendimientoEventos(const FiltrosReporte& filtros) const;
    ResultadoReporte trazabilidadCertificacion(const FiltrosReporte& filtros) const;

    std::string connStr_;
};
