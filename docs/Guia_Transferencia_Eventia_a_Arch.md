# Guía completa: transferir Eventia (C++ / Crow / SQL Server) a Arch Linux

> **Proyecto:** Eventia — API REST en C++ con Crow + frontend HTML/CSS/JS + SQL Server.
> **Objetivo:** compilar, ejecutar y mantener el proyecto en Arch Linux sin depender de Visual Studio.
> **Alcance:** esta guía **no modifica el código**. Describe paso a paso qué instalar, qué archivos crear y qué pequeños parches aplicar cuando decidas hacer el port.
> **Probado conceptualmente con:** Arch Linux actualizado a diciembre de 2026 (x86_64). Los comandos aplican a cualquier instalación rolling reciente.
>
> **Guía hermana:** si usas Fedora, existe una guía equivalente en [`Guia_Transferencia_Eventia_a_Fedora.md`](Guia_Transferencia_Eventia_a_Fedora.md). Los parches de código de la Fase 4 son **idénticos** en cualquier Linux; si cambias uno, actualiza el otro.

---

## Índice

1. [Resumen ejecutivo](#1-resumen-ejecutivo)
2. [Qué es portable y qué no](#2-qué-es-portable-y-qué-no)
3. [Fase 0 — Copia de seguridad y punto de partida](#3-fase-0--copia-de-seguridad-y-punto-de-partida)
4. [Fase 1 — Preparar Arch Linux](#4-fase-1--preparar-arch-linux)
5. [Fase 2 — Base de datos SQL Server](#5-fase-2--base-de-datos-sql-server)
6. [Fase 3 — Compilación con CMake + vcpkg](#6-fase-3--compilación-con-cmake--vcpkg)
7. [Fase 4 — Parches de código para Linux](#7-fase-4--parches-de-código-para-linux)
8. [Fase 5 — Ejecutar backend y frontend](#8-fase-5--ejecutar-backend-y-frontend)
9. [Fase 6 — Verificación funcional](#9-fase-6--verificación-funcional)
10. [Problemas comunes y soluciones](#10-problemas-comunes-y-soluciones)
11. [Alternativas si el driver de Microsoft falla](#11-alternativas-si-el-driver-de-microsoft-falla)
12. [Checklist final](#12-checklist-final)
13. [Anexo A — Bloque completo de comandos](#13-anexo-a--bloque-completo-de-comandos)
14. [Anexo B — Diferencias Windows vs Arch](#14-anexo-b--diferencias-windows-vs-arch)

---

## 1. Resumen ejecutivo

El proyecto usa **CrowCpp 1.3.5** (header-only, instalado con vcpkg), **ODBC** para hablar con SQL Server y **MSVC/MSBuild** como sistema de compilación. En Arch Linux:

- **Crow funciona sin cambios** (es multiplataforma).
- **El frontend funciona sin cambios** (es HTML/CSS/JS estático).
- **La lógica de negocio no se toca**.
- Hay que resolver cinco puntos concretos:

| # | Punto | Dificultad |
|---|---|---|
| 1 | Cambiar MSBuild por **CMake + vcpkg** | Baja |
| 2 | Reemplazar APIs de Windows (`windows.h`, `MultiByteToWideChar`, `localtime_s`) | Media |
| 3 | Corregir el manejo de **UTF-16 / `SQLWCHAR`** (los acentos) | **Alta, es el punto crítico** |
| 4 | Instalar el **driver ODBC 18** y ajustar la cadena de conexión | Media |
| 5 | Tener SQL Server disponible (Podman/Docker en Arch o el de Windows en red) | Media |

**Particularidades de Arch:**

- No hay paquetes `-devel`: `unixodbc` ya incluye cabeceras (`/usr/include/sql.h`, `sqlext.h`).
- El driver de Microsoft **no está en los repositorios oficiales**: se instala desde el **AUR** (`msodbcsql` y `mssql-tools`).
- Arch es **rolling release**: actualiza el sistema completo antes de compilar y evita actualizaciones parciales.
- `podman` y `docker` están ambos en `extra`; Podman es la opción nativa y sin demonio.
- **No hay firewall ni SELinux activos por defecto.** Solo configúralos si los instalaste.

**Ruta recomendada:** Arch nativo + Podman con SQL Server 2022 + ejecutar la app directamente en Arch. Si el paquete AUR del driver diera problemas, la guía incluye dos alternativas (FreeTDS y distrobox con Ubuntu).

---

## 2. Qué es portable y qué no

| Componente | ¿Funciona en Arch? | Acción |
|---|---|---|
| `crow.h`, `CROW_ROUTE`, `crow::CORSHandler`, JSON | Sí | Reinstalar Crow con vcpkg (`x64-linux`) |
| 18 archivos `.cpp` de `Api*` y modelos | Sí | Ninguna |
| `Web/` (HTML, CSS, JS) | Sí | Servir con un servidor estático |
| `Eventia.vcxproj` | No | Sustituir por `CMakeLists.txt` (se puede conservar para Windows) |
| `Conexion.h` | No | Quitar `windows.h` y `#pragma comment(lib, ...)` |
| `SqlUtf8.h` | No | **Reescribir** conversión UTF-8 ↔ UTF-16 |
| `ReporteDatabase.cpp` | No | `localtime_s` → `localtime_r` |
| `Main.cpp` | Parcial | Cadena de conexión por variable de entorno |
| SQL Server | No nativo | Podman/Docker o instancia remota/Windows |
| Driver ODBC | Sí (AUR) | `msodbcsql` + `unixodbc` |

### Tablas de la base de datos

El repositorio **no incluye ningún script `.sql`**. El esquema solo existe en tu SQL Server actual. Las tablas que usa el código son:

`Asistentes`, `Usuarios`, `Eventos`, `Ponentes`, `Charlas`, `Inscripciones`, `Certificados`.

Es obligatorio exportar el esquema (y opcionalmente los datos) antes de dejar Windows.

---

## 3. Fase 0 — Copia de seguridad y punto de partida

### 3.1 En Windows (antes de migrar)

1. Cierra Visual Studio.
2. Exporta la base de datos (ver [Fase 2](#5-fase-2--base-de-datos-sql-server)).
3. Comprueba que el repositorio está limpio o haz un commit:

```powershell
git status
git add -A
git commit -m "Punto de partida antes de migrar a Arch"
git push
```

4. Clona el repositorio en Arch:

```bash
git clone https://github.com/N4zir/Eventia.git ~/Eventia
cd ~/Eventia
```

> Si vas a trabajar con una copia local (sin GitHub), copia la carpeta del proyecto por red/USB.

### 3.2 Estructura esperada

```
Eventia/
├── Main.cpp
├── Api*.cpp / Api*.h
├── *Database.cpp / *Database.h
├── Conexion.h
├── SqlUtf8.h
├── Eventia.vcxproj        # se conserva para Windows
├── CMakeLists.txt         # NUEVO
├── CMakePresets.json      # NUEVO
├── vcpkg.json             # NUEVO
├── db/                    # NUEVO (script exportado de SQL Server)
│   └── Eventia_DB.sql
├── docs/
│   ├── Guia_Transferencia_Eventia_a_Arch.md
│   └── Guia_Transferencia_Eventia_a_Fedora.md
└── Web/                   # frontend, sin cambios
```

---

## 4. Fase 1 — Preparar Arch Linux

### 4.1 Actualización y paquetes base

Arch **no soporta actualizaciones parciales**. Actualiza todo antes de instalar nada:

```bash
sudo pacman -Syu
```

> Antes de un `-Syu` grande, revisa <https://archlinux.org/news/> por si hay intervención manual.

Instala herramientas de compilación, ODBC y utilidades que necesita vcpkg:

```bash
sudo pacman -S --needed \
    base-devel cmake ninja git curl zip unzip tar \
    pkgconf unixodbc freetds
```

- `base-devel` incluye `gcc`, `make`, `fakeroot`, `pkgconf` y lo necesario para `makepkg`.
- `unixodbc` ya trae las cabeceras; **no existe** un paquete `unixodbc-devel` en Arch.
- `freetds` es opcional (plan B), pero conviene tenerlo instalado.

Verifica:

```bash
gcc --version
g++ --version
cmake --version      # se recomienda 3.21 o superior
ninja --version
odbcinst -j
```

> Si `cmake` es 4.x (probable en Arch), no hay problema: el proyecto declara `cmake_minimum_required(VERSION 3.21)`. Los ports de vcpkg ya están adaptados. Ver [Problemas comunes](#10-problemas-comunes-y-soluciones) si algún port falla por política de CMake.

### 4.2 vcpkg

```bash
git clone https://github.com/microsoft/vcpkg.git ~/vcpkg
~/vcpkg/bootstrap-vcpkg.sh -disableMetrics

# Añadir al PATH / variable de entorno
echo 'export VCPKG_ROOT="$HOME/vcpkg"' >> ~/.bashrc
echo 'export PATH="$PATH:$VCPKG_ROOT"' >> ~/.bashrc
source ~/.bashrc

vcpkg version
```

> vcpkg compilará `asio` y `crow` la primera vez. Puede tardar varios minutos. Asegúrate de tener al menos 2 GB libres en `$HOME`.

Si usas `zsh` (habitual en Arch con Oh My Zsh), escribe las variables en `~/.zshrc` en lugar de `~/.bashrc`.

### 4.3 Driver ODBC 18 de Microsoft (AUR)

Microsoft no publica paquetes oficiales para Arch, pero el AUR empaqueta el RPM de RHEL 9. A la fecha de esta guía:

- `msodbcsql` → **18.7.1.1** (driver).
- `mssql-tools` → **18.6.2.1** (`sqlcmd` y `bcp`).

Instálalos compilando desde el AUR (no ejecutes `makepkg` como root):

```bash
cd ~

git clone https://aur.archlinux.org/msodbcsql.git
cd msodbcsql
makepkg -si
cd ~

git clone https://aur.archlinux.org/mssql-tools.git
cd mssql-tools
makepkg -si
cd ~
```

`makepkg -si` instala automáticamente las dependencias de los repositorios (`unixodbc`, `krb5`, `curl`) y luego el paquete.

> **AUR no es oficial.** Revisa el `PKGBUILD` antes de compilar y consulta los comentarios del paquete si algo falla. Una alternativa es usar un helper como `paru` o `yay`, pero no es obligatorio:
>
> ```bash
> git clone https://aur.archlinux.org/paru.git
> cd paru && makepkg -si
> paru -S msodbcsql mssql-tools
> ```

El paquete `mssql-tools` crea enlaces en `/usr/bin`, así que `sqlcmd` queda disponible directamente:

```bash
sqlcmd -?
```

Verifica el registro del driver:

```bash
odbcinst -q -d
# Debe aparecer: [ODBC Driver 18 for SQL Server]

# Comprueba que no falten librerías compartidas
ldd /opt/microsoft/msodbcsql18/lib64/libmsodbcsql-18.*.so.* | grep "not found" || echo "Driver OK"
```

> El AUR instala el driver en `/opt/microsoft/msodbcsql` y deja un symlink `/opt/microsoft/msodbcsql18`. La ruta de `ldd` funciona con el symlink.

### 4.4 Firewall y módulos de seguridad

Arch **no trae firewall activo por defecto**. Verifica qué está escuchando:

```bash
sudo ss -lntp
```

Si solo ejecutas todo en `localhost`, **no** abras puertos.

Si accedes desde otro equipo y usas un firewall:

```bash
# ufw (si lo instalaste)
sudo ufw allow 18080/tcp
sudo ufw status

# firewalld (si lo instalaste)
sudo firewall-cmd --permanent --add-port=18080/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-ports
```

Si usas `nftables` directamente, añade la regla a `/etc/nftables.conf` y recarga con `sudo systemctl reload nftables`.

**SELinux:** Arch no lo habilita por defecto. Si lo activaste manualmente, añade `:Z` a los bind mounts de Podman. En una instalación estándar de Arch **no necesitas `:Z`**. AppArmor es opcional y no afecta a este proyecto.

---

## 5. Fase 2 — Base de datos SQL Server

Elige **una** de las rutas.

### Ruta A — SQL Server en Podman (recomendada)

```bash
sudo pacman -S --needed podman

podman run -d --name eventia-sql \
  -e ACCEPT_EULA=Y \
  -e MSSQL_SA_PASSWORD='Eventia#2026' \
  -e MSSQL_PID=Developer \
  -p 1433:1433 \
  -v eventia_mssql:/var/opt/mssql \
  mcr.microsoft.com/mssql/server:2022-latest
```

La contraseña debe cumplir la política de SQL Server: mínimo 8 caracteres, mayúscula, minúscula, dígito y símbolo. `Eventia#2026` cumple.

Espera a que arranque (2–4 GB de RAM recomendados):

```bash
podman ps
podman logs -f eventia-sql
# Cuando veas "SQL Server is now ready for client connections", pulsa Ctrl+C
```

Comprueba la conexión:

```bash
podman exec -it eventia-sql /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P 'Eventia#2026' -C -Q "SELECT @@VERSION"
```

> En imágenes antiguas las herramientas están en `/opt/mssql-tools/bin/sqlcmd`. Si la ruta no existe, prueba esa.

> **ARM:** la imagen oficial de SQL Server es solo `amd64`. Arch oficial es `x86_64`, así que no aplica. Si usas Arch Linux ARM, añade `--platform linux/amd64` (lento por emulación) o usa `mcr.microsoft.com/azure-sql-edge`.

#### 5.1 Exportar el esquema desde Windows

**Opción 1 — Generate Scripts (recomendada, sin datos):**

1. Abre SQL Server Management Studio (SSMS).
2. Clic derecho en `Eventia_DB` → **Tasks → Generate Scripts**.
3. Selecciona **Specific database objects** → marca las 7 tablas.
4. **Advanced → Types of data to script**:
   - `Schema only` si solo quieres estructura.
   - `Schema and data` si quieres conservar los registros de prueba.
5. Guarda como `db/Eventia_DB.sql` en el proyecto.

**Opción 2 — Copia de seguridad `.bak` (conserva todo):**

```sql
BACKUP DATABASE Eventia_DB
TO DISK = 'C:\temp\Eventia_DB.bak'
WITH INIT, COMPRESSION;
```

Copia el `.bak` a Arch y restáuralo dentro del contenedor:

```bash
podman cp Eventia_DB.bak eventia-sql:/var/opt/mssql/backup/Eventia_DB.bak

podman exec -it eventia-sql /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P 'Eventia#2026' -C \
  -Q "RESTORE FILELISTONLY FROM DISK='/var/opt/mssql/backup/Eventia_DB.bak'"
```

Con los nombres lógicos que devuelva el comando anterior:

```bash
podman exec -it eventia-sql /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P 'Eventia#2026' -C \
  -Q "RESTORE DATABASE Eventia_DB FROM DISK='/var/opt/mssql/backup/Eventia_DB.bak' WITH REPLACE,
      MOVE 'Eventia_DB'     TO '/var/opt/mssql/data/Eventia_DB.mdf',
      MOVE 'Eventia_DB_log' TO '/var/opt/mssql/data/Eventia_DB_log.ldf'"
```

#### 5.2 Crear la base y cargar el script

```bash
# 1) Crear la base si no existe
podman exec -it eventia-sql /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P 'Eventia#2026' -C \
  -Q "IF DB_ID('Eventia_DB') IS NULL CREATE DATABASE Eventia_DB;"

# 2) Copiar el script al contenedor
podman cp db/Eventia_DB.sql eventia-sql:/tmp/Eventia_DB.sql

# 3) Ejecutarlo
podman exec -it eventia-sql /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P 'Eventia#2026' -C \
  -d Eventia_DB -i /tmp/Eventia_DB.sql
```

Verifica las tablas:

```bash
podman exec -it eventia-sql /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P 'Eventia#2026' -C -d Eventia_DB \
  -Q "SELECT name FROM sys.tables ORDER BY name;"
```

Debe listar: `Asistentes`, `Certificados`, `Charlas`, `Eventos`, `Inscripciones`, `Ponentes`, `Usuarios`.

#### 5.3 Arranque tras reiniciar Arch

Podman rootless no arranca el contenedor automáticamente salvo que lo configures. La opción más simple:

```bash
systemctl --user enable --now podman-restart.service
podman update --restart=unless-stopped eventia-sql
loginctl enable-linger "$USER"
```

`loginctl enable-linger` permite que tus servicios de usuario sigan activos sin tener la sesión abierta.

**Alternativa moderna: Quadlet** (recomendada a largo plazo; Podman 4.4+, Arch trae 6.x). Crea `~/.config/containers/systemd/eventia-sql.container`:

```ini
[Unit]
Description=SQL Server para Eventia
After=network-online.target

[Container]
Image=mcr.microsoft.com/mssql/server:2022-latest
ContainerName=eventia-sql
PublishPort=1433:1433
Environment=ACCEPT_EULA=Y
Environment=MSSQL_SA_PASSWORD=Eventia#2026
Environment=MSSQL_PID=Developer
Volume=eventia_mssql:/var/opt/mssql

[Install]
WantedBy=default.target
```

Luego:

```bash
# Elimina el contenedor creado a mano para que no choque con el nombre
podman rm -f eventia-sql

systemctl --user daemon-reload
systemctl --user start eventia-sql.service
systemctl --user status eventia-sql.service
loginctl enable-linger "$USER"
```

> No mezcles las dos estrategias: si usas Quadlet, no vuelvas a lanzar `podman run` con el mismo nombre.

#### 5.4 Volumen y SELinux

- El volumen `eventia_mssql` es un **volumen con nombre** de Podman: no hay problemas de permisos ni de SELinux.
- Si usas un bind mount (`-v /ruta:/var/opt/mssql`) y tienes SELinux activo, añade `:Z` para reetiquetar:

```bash
-v /srv/eventia/mssql:/var/opt/mssql:Z
```

En Arch sin SELinux, `:Z` no es necesario.

### Ruta B — Mantener SQL Server en Windows

Útil si quieres migrar solo el cliente y no tocar la base de datos.

1. **SQL Server Configuration Manager** → *SQL Server Network Configuration* → *Protocols for SERVER01* → habilita **TCP/IP**.
2. Pestaña **IP Addresses** → en `IPAll` pon el puerto **1433** (y borra el dinámico si lo hubiera).
3. Reinicia el servicio `SQL Server (SERVER01)`.
4. Firewall de Windows → regla de entrada TCP **1433**.
5. Comprueba la IP del PC Windows:

```powershell
ipconfig
```

6. Desde Arch:

```bash
sqlcmd -S 192.168.1.50,1433 -U sa -P '4444' -C -Q "SELECT @@VERSION"
```

7. Cadena de conexión en Arch:

```
Driver={ODBC Driver 18 for SQL Server};Server=192.168.1.50,1433;Database=Eventia_DB;UID=sa;PWD=4444;TrustServerCertificate=yes;
```

> Nota: la cadena actual usa `Server=.\SERVER01`, una instancia nombrada local de Windows. En Linux **no** funciona: usa `IP,1433` o `tcp:IP,1433`. Si Windows corre en la misma máquina que un Arch virtualizado, usa la IP del host, no `localhost`.

### Ruta C — Docker (opcional)

Si prefieres Docker en lugar de Podman:

```bash
sudo pacman -S --needed docker docker-compose
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"
# Cierra sesión y vuelve a entrar para aplicar el grupo
```

Crea `docker-compose.yml` en la raíz del proyecto:

```yaml
services:
  sqlserver:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: eventia-sql
    environment:
      ACCEPT_EULA: "Y"
      MSSQL_SA_PASSWORD: "Eventia#2026"
      MSSQL_PID: "Developer"
    ports:
      - "1433:1433"
    volumes:
      - eventia_mssql:/var/opt/mssql

volumes:
  eventia_mssql:
```

Y arranca:

```bash
docker compose up -d
# o: docker-compose up -d
```

---

## 6. Fase 3 — Compilación con CMake + vcpkg

### 6.1 `vcpkg.json`

Crea este archivo en la raíz del proyecto:

```json
{
  "name": "eventia",
  "version-string": "1.0.0",
  "dependencies": [ "crow" ]
}
```

> Si vcpkg avisa de que falta `builtin-baseline`, es solo un aviso de reproducibilidad. Puedes fijarlo después con `vcpkg x-update-baseline`.

### 6.2 `CMakeLists.txt`

```cmake
cmake_minimum_required(VERSION 3.21)
project(Eventia LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

if (MSVC)
    # /utf-8 mantiene los literales UTF-8 iguales en Windows y Linux
    add_compile_options(/utf-8 /W3 /D_CRT_SECURE_NO_WARNINGS)
else()
    add_compile_options(-Wall -Wextra -Wno-unused-parameter)
endif()

find_package(Crow CONFIG REQUIRED)
find_package(ODBC REQUIRED)
find_package(Threads REQUIRED)

add_executable(Eventia
    Main.cpp
    ApiAsistentes.cpp      ApiCertificados.cpp   ApiCharlas.cpp
    ApiEvento.cpp          ApiEventosCrud.cpp    ApiInscripciones.cpp
    ApiPonentes.cpp        ApiReportes.cpp       ApiUsuarios.cpp
    AsistenteDatabase.cpp  CertificadoDatabase.cpp
    CharlaDatabase.cpp     EventoDatabase.cpp    InscripcionDatabase.cpp
    PonenteDatabase.cpp    ReporteDatabase.cpp   UsuarioDatabase.cpp
)

target_link_libraries(Eventia PRIVATE
    Crow::Crow
    ODBC::ODBC
    Threads::Threads
)
```

> `CMakeLists.txt` y `Eventia.vcxproj` pueden convivir. Si añades un `.cpp` nuevo, regístralo en **ambos**.

### 6.3 `CMakePresets.json`

```json
{
  "version": 3,
  "configurePresets": [
    {
      "name": "linux-debug",
      "generator": "Ninja",
      "binaryDir": "${sourceDir}/build/linux-debug",
      "cacheVariables": {
        "CMAKE_BUILD_TYPE": "Debug",
        "CMAKE_TOOLCHAIN_FILE": "$env{VCPKG_ROOT}/scripts/buildsystems/vcpkg.cmake"
      }
    },
    {
      "name": "linux-release",
      "generator": "Ninja",
      "binaryDir": "${sourceDir}/build/linux-release",
      "cacheVariables": {
        "CMAKE_BUILD_TYPE": "Release",
        "CMAKE_TOOLCHAIN_FILE": "$env{VCPKG_ROOT}/scripts/buildsystems/vcpkg.cmake"
      }
    }
  ],
  "buildPresets": [
    { "name": "linux-debug", "configurePreset": "linux-debug" },
    { "name": "linux-release", "configurePreset": "linux-release" }
  ]
}
```

### 6.4 Configurar y compilar

```bash
cd ~/Eventia
source ~/.bashrc          # asegura VCPKG_ROOT (o ~/.zshrc)
cmake --preset linux-debug
cmake --build --preset linux-debug
```

El binario queda en `build/linux-debug/Eventia`.

Si algo falla:

```bash
# Reconfigurar desde cero si cambiaste vcpkg.json o CMakeLists
rm -rf build/linux-debug
cmake --preset linux-debug
```

> **Nota sobre Arch rolling:** si actualizas GCC o CMake a una versión mayor, borra `build/` y vuelve a configurar. vcpkg también puede necesitar `rm -rf build/linux-debug` si cambió el compilador.

---

## 7. Fase 4 — Parches de código para Linux

> **Importante:** esta sección describe los cambios. No se aplican automáticamente; hazlos cuando decidas portar el proyecto. Son los mismos en Arch, Fedora, Ubuntu o cualquier Linux.

### 7.1 `SqlUtf8.h` — el punto crítico (UTF-16 y acentos)

**Problema:** `unixODBC` define `SQLWCHAR` como `unsigned short` de **2 bytes** (UTF-16). En Linux `wchar_t` es de **4 bytes**. El código actual hace `(SQLWCHAR*)w.c_str()` sobre un `std::wstring`; en Linux eso produce texto corrupto y rompe todos los acentos.

**Solución:** usar un tipo de cadena cuyo tamaño coincida con `SQLWCHAR` (`wchar_t` en Windows, `char16_t` en Linux) y convertir UTF-8 ↔ UTF-16 manualmente.

Reemplaza el contenido de `SqlUtf8.h` por:

```cpp
#pragma once
#include <sql.h>
#include <sqlext.h>
#include <cstdint>
#include <stdexcept>
#include <string>

// SQLWCHAR mide 2 bytes en Windows y en unixODBC (salvo SQL_WCHART_CONVERT).
// wchar_t mide 2 en Windows pero 4 en Linux: no sirve como tipo de intercambio.
#if defined(_WIN32)
using CaracterODBC = wchar_t;
#else
using CaracterODBC = char16_t;
#endif
using CadenaODBC = std::basic_string<CaracterODBC>;

static_assert(sizeof(CaracterODBC) == sizeof(SQLWCHAR),
    "CaracterODBC debe medir lo mismo que SQLWCHAR");

inline SQLWCHAR* ptrSql(CadenaODBC& s) {
    return reinterpret_cast<SQLWCHAR*>(s.data());
}
inline const SQLWCHAR* ptrSql(const CadenaODBC& s) {
    return reinterpret_cast<const SQLWCHAR*>(s.c_str());
}

// UTF-8 (API/JSON) -> UTF-16 (ODBC)
inline CadenaODBC aWide(const std::string& s) {
    CadenaODBC salida;
    salida.reserve(s.size());
    for (std::size_t i = 0; i < s.size();) {
        const unsigned char c = static_cast<unsigned char>(s[i]);
        std::uint32_t cp = 0;
        std::size_t extra = 0;
        if (c < 0x80)                { cp = c;        extra = 0; }
        else if ((c & 0xE0) == 0xC0) { cp = c & 0x1F; extra = 1; }
        else if ((c & 0xF0) == 0xE0) { cp = c & 0x0F; extra = 2; }
        else if ((c & 0xF8) == 0xF0) { cp = c & 0x07; extra = 3; }
        else { salida.push_back(u'\uFFFD'); ++i; continue; }

        if (i + extra >= s.size()) { salida.push_back(u'\uFFFD'); break; }

        bool valido = true;
        for (std::size_t k = 1; k <= extra; ++k) {
            const unsigned char cc = static_cast<unsigned char>(s[i + k]);
            if ((cc & 0xC0) != 0x80) { valido = false; break; }
            cp = (cp << 6) | (cc & 0x3F);
        }
        i += extra + 1;
        if (!valido) { salida.push_back(u'\uFFFD'); continue; }

        if (cp <= 0xFFFF) {
            salida.push_back(static_cast<char16_t>(cp));
        } else {
            cp -= 0x10000;
            salida.push_back(static_cast<char16_t>(0xD800 + (cp >> 10)));
            salida.push_back(static_cast<char16_t>(0xDC00 + (cp & 0x3FF)));
        }
    }
    return salida;
}

// UTF-16 (ODBC) -> UTF-8 (API/JSON)
inline std::string aUtf8(const CadenaODBC& w) {
    std::string salida;
    salida.reserve(w.size());
    for (std::size_t i = 0; i < w.size(); ++i) {
        std::uint32_t cp = static_cast<std::uint16_t>(w[i]);
        if (cp >= 0xD800 && cp <= 0xDBFF && i + 1 < w.size()) {
            const std::uint32_t bajo = static_cast<std::uint16_t>(w[i + 1]);
            if (bajo >= 0xDC00 && bajo <= 0xDFFF) {
                cp = 0x10000 + ((cp - 0xD800) << 10) + (bajo - 0xDC00);
                ++i;
            }
        }
        if (cp < 0x80) {
            salida.push_back(static_cast<char>(cp));
        } else if (cp < 0x800) {
            salida.push_back(static_cast<char>(0xC0 | (cp >> 6)));
            salida.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
        } else if (cp < 0x10000) {
            salida.push_back(static_cast<char>(0xE0 | (cp >> 12)));
            salida.push_back(static_cast<char>(0x80 | ((cp >> 6) & 0x3F)));
            salida.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
        } else {
            salida.push_back(static_cast<char>(0xF0 | (cp >> 18)));
            salida.push_back(static_cast<char>(0x80 | ((cp >> 12) & 0x3F)));
            salida.push_back(static_cast<char>(0x80 | ((cp >> 6) & 0x3F)));
            salida.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
        }
    }
    return salida;
}

inline SQLRETURN ejecutar(SQLHSTMT stmt, const std::string& sql) {
    CadenaODBC w = aWide(sql);
    return SQLExecDirectW(stmt, ptrSql(w), SQL_NTS);
}

inline std::string leerTexto(SQLHSTMT stmt, SQLUSMALLINT columna) {
    SQLWCHAR buffer[1024] = { 0 };
    SQLLEN indicador = 0;
    if (!SQL_SUCCEEDED(SQLGetData(stmt, columna, SQL_C_WCHAR, buffer, sizeof(buffer), &indicador)))
        return "";
    if (indicador == SQL_NULL_DATA)
        return "";

    std::size_t largo = 0;
    if (indicador > 0)
        largo = static_cast<std::size_t>(indicador) / sizeof(SQLWCHAR);
    else
        while (largo < 1024 && buffer[largo] != 0) ++largo;

    return aUtf8(CadenaODBC(reinterpret_cast<const CaracterODBC*>(buffer), largo));
}

// Los buffers deben seguir vivos hasta después de ejecutar().
inline void bindTexto(SQLHSTMT stmt, SQLUSMALLINT pos, const CadenaODBC& w,
    SQLLEN& indicador, SQLULEN tamanio) {
    SQLLEN bytes = static_cast<SQLLEN>(w.size() * sizeof(SQLWCHAR));
    indicador = bytes;
    SQLBindParameter(stmt, pos, SQL_PARAM_INPUT, SQL_C_WCHAR, SQL_WVARCHAR,
        tamanio, 0, const_cast<SQLWCHAR*>(ptrSql(w)), bytes, &indicador);
}

inline void bindFecha(SQLHSTMT stmt, SQLUSMALLINT pos, const CadenaODBC& w,
    SQLLEN& indicador) {
    SQLLEN bytes = static_cast<SQLLEN>(w.size() * sizeof(SQLWCHAR));
    indicador = bytes;
    SQLBindParameter(stmt, pos, SQL_PARAM_INPUT, SQL_C_WCHAR, SQL_WVARCHAR,
        10, 0, const_cast<SQLWCHAR*>(ptrSql(w)), bytes, &indicador);
}

inline void bindTextoOpcional(SQLHSTMT stmt, SQLUSMALLINT pos, const CadenaODBC& w,
    SQLLEN& indicador, SQLULEN tamanio) {
    SQLLEN bytes = static_cast<SQLLEN>(w.size() * sizeof(SQLWCHAR));
    indicador = w.empty() ? SQL_NULL_DATA : bytes;
    SQLBindParameter(stmt, pos, SQL_PARAM_INPUT, SQL_C_WCHAR, SQL_WVARCHAR,
        tamanio, 0, const_cast<SQLWCHAR*>(ptrSql(w)), bytes, &indicador);
}
```

`bindEntero`, `bindEnteroOpcional`, `bindDecimal`, `bindBit`, `hayFilasAfectadas` y `ejecutarDelete` **no cambian**.

### 7.2 `Conexion.h` — quitar dependencias de Windows

**Elimina** estas tres líneas:

```cpp
#include <windows.h>
#pragma comment(lib, "odbc32.lib")
#define _CRT_SECURE_NO_WARNINGS   // opcional, ya no es necesaria
```

El constructor cambia a:

```cpp
CadenaODBC w = aWide(connStr);
SQLRETURN ret = SQLDriverConnectW(dbc, nullptr,
    ptrSql(w), SQL_NTS,
    nullptr, 0, nullptr, SQL_DRIVER_NOPROMPT);
```

`existePorId`, el destructor y el resto de la clase no cambian.

### 7.3 Sustituir `wstring` por `CadenaODBC`

En estos 8 archivos, cambia las declaraciones `wstring x = aWide(...)` por `CadenaODBC x = aWide(...)`:

- `AsistenteDatabase.cpp`
- `CertificadoDatabase.cpp`
- `CharlaDatabase.cpp`
- `EventoDatabase.cpp`
- `InscripcionDatabase.cpp`
- `PonenteDatabase.cpp`
- `ReporteDatabase.cpp`
- `UsuarioDatabase.cpp`

Son unas 30 líneas en total. Los arreglos `SQLWCHAR state[10]` y `SQLWCHAR message[512]` de `SQLGetDiagRecW` **no** se tocan: ya están bien tipados.

### 7.4 `ReporteDatabase.cpp` — `localtime_s`

Dentro del `namespace { ... }` añade:

```cpp
#include <ctime>

void tiempoLocal(std::time_t t, std::tm& salida) {
#if defined(_WIN32)
    localtime_s(&salida, &t);
#else
    localtime_r(&t, &salida);
#endif
}
```

Y sustituye las dos llamadas:

```cpp
localtime_s(&tiempo, &ahora);
```

por:

```cpp
tiempoLocal(ahora, tiempo);
```

### 7.5 `Main.cpp` — conexión por variable de entorno

```cpp
#include <cstdlib>
#include <iostream>
#include "ApiEvento.h"
using namespace std;

int main() {
    const char* env = std::getenv("EVENTIA_DB_CONN");
    const string connStr = env ? env :
        "Driver={ODBC Driver 18 for SQL Server};"
        "Server=localhost,1433;"
        "Database=Eventia_DB;"
        "UID=sa;PWD=Eventia#2026;"
        "TrustServerCertificate=yes;";

    int puerto = 18080;
    if (const char* p = std::getenv("EVENTIA_PORT"))
        puerto = std::atoi(p);

    ApiEvento api(connStr);
    api.iniciar(puerto);
    return 0;
}
```

Así el mismo binario sirve en Windows y Linux y las credenciales no quedan incrustadas.

### 7.6 Resumen de archivos tocados

| Archivo | Cambio |
|---|---|
| `SqlUtf8.h` | Reescritura completa (UTF-8 ↔ UTF-16 portable) |
| `Conexion.h` | Quitar `windows.h`, `#pragma comment`, `_CRT_SECURE_NO_WARNINGS` |
| 8 × `*Database.cpp` | `wstring` → `CadenaODBC` |
| `ReporteDatabase.cpp` | Helper `tiempoLocal` + 2 llamadas |
| `Main.cpp` | `EVENTIA_DB_CONN` y `EVENTIA_PORT` |
| `Api*.cpp`, modelos, `Web/` | **Sin cambios** |

---

## 8. Fase 5 — Ejecutar backend y frontend

### 8.1 Backend

```bash
cd ~/Eventia

export EVENTIA_DB_CONN='Driver={ODBC Driver 18 for SQL Server};Server=127.0.0.1,1433;Database=Eventia_DB;UID=sa;PWD=Eventia#2026;TrustServerCertificate=yes;'
export EVENTIA_PORT=18080

./build/linux-debug/Eventia
```

Deberías ver los logs de Crow indicando que escucha en el puerto 18080.

> Si usas la Ruta B (SQL Server en Windows), cambia `127.0.0.1` por la IP del PC Windows.

### 8.2 Frontend

En otra terminal:

```bash
cd ~/Eventia
python3 -m http.server 5500 --directory Web
```

Abre en el navegador:

```
http://localhost:5500/login.html
```

`Web/js/comun.js` ya apunta a `http://localhost:18080`, así que no hay que tocar nada si todo corre en la misma máquina.

Si accedes desde otro equipo:

1. Abre los puertos en tu firewall (18080 y, si sirves el frontend, 5500).
2. Cambia `API_BASE` en `Web/js/comun.js` por `http://IP_DE_ARCH:18080`.

### 8.3 Ejecución en segundo plano (opcional)

```bash
nohup ./build/linux-debug/Eventia > eventia.log 2>&1 &
tail -f eventia.log
```

Para una unidad systemd de usuario, crea `~/.config/systemd/user/eventia.service`:

```ini
[Unit]
Description=Eventia API
After=network-online.target

[Service]
WorkingDirectory=%h/Eventia
Environment=EVENTIA_DB_CONN=Driver={ODBC Driver 18 for SQL Server};Server=127.0.0.1,1433;Database=Eventia_DB;UID=sa;PWD=Eventia#2026;TrustServerCertificate=yes;
Environment=EVENTIA_PORT=18080
ExecStart=%h/Eventia/build/linux-debug/Eventia
Restart=on-failure

[Install]
WantedBy=default.target
```

```bash
systemctl --user daemon-reload
systemctl --user enable --now eventia.service
systemctl --user status eventia.service
```

> Si la contraseña tiene caracteres especiales, valora usar `EnvironmentFile=%h/.config/eventia.env` con permisos `600` en lugar de `Environment=`.

---

## 9. Fase 6 — Verificación funcional

### 9.1 API

```bash
# Listado básico
curl -s http://localhost:18080/eventos | head

# CORS (preflight)
curl -i -X OPTIONS http://localhost:18080/eventos \
  -H "Origin: http://localhost:5500" \
  -H "Access-Control-Request-Method: POST"

# Login
curl -i -X POST http://localhost:18080/login \
  -H "Content-Type: application/json" \
  -d '{"nombreUsuario":"admin","clave":"TU_CLAVE"}'
```

### 9.2 Prueba de acentos (obligatoria)

Crea un evento con texto acentuado y vuelve a leerlo:

```bash
curl -s -X POST http://localhost:18080/eventos \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Seminario de Educación y Gestión","fechaInicio":"2026-12-10","fechaFin":"2026-12-11"}'
```

La respuesta debe contener **`Educación`**, no `EducaciÃ³n` ni `Educaci?n`.

### 9.3 Locale UTF-8

Comprueba tu locale:

```bash
locale
```

Debe incluir `LANG=...UTF-8` (por ejemplo `en_US.UTF-8` o `es_AR.UTF-8`). Si aparece `LANG=C` o `POSIX`, configúralo en `/etc/locale.gen`, ejecuta `sudo locale-gen` y expórtalo en tu shell. Un locale no UTF-8 no rompe la base (los bytes viajan igual), pero complica la depuración en terminal.

### 9.4 Checklist funcional

- [ ] `odbcinst -q -d` lista `ODBC Driver 18 for SQL Server`.
- [ ] `sqlcmd` conecta y `SELECT @@VERSION` responde.
- [ ] `sys.tables` muestra las 7 tablas.
- [ ] `GET /eventos` responde 200.
- [ ] `POST /login` valida credenciales.
- [ ] CRUD de asistentes, eventos, ponentes, charlas, inscripciones, certificados y usuarios.
- [ ] Reportes básico, intermedio y avanzado generan datos.
- [ ] Acentos correctos en crear y leer.
- [ ] El panel del navegador no muestra errores de CORS.
- [ ] Consola sin fugas de memoria ni bloqueos tras varias peticiones.

---

## 10. Problemas comunes y soluciones

| Síntoma | Causa probable | Solución |
|---|---|---|
| `makepkg` falla con "Running makepkg as root is not allowed" | Ejecutaste con `sudo` | Compila como usuario normal; `makepkg -si` pedirá sudo solo para instalar |
| `ERROR: One or more PGP signatures could not be verified` | Clave del AUR/fuente no importada | Revisa el `PKGBUILD`; `gpg --recv-keys ...` o usa `--skippgpcheck` solo si confías |
| `ERROR: Integrity checks are missing or invalid` en `msodbcsql` | Microsoft actualizó/retiró el RPM | `updpkgsums` dentro del repo AUR y `makepkg -si`; revisa si hay versión nueva |
| `Can't open lib 'ODBC Driver 18 for SQL Server'` | Driver no instalado o no registrado | `odbcinst -q -d`; reinstala `msodbcsql`; revisa `/etc/odbcinst.ini` |
| `odbcinst -q -d` no muestra nada | El `.install` del AUR no se ejecutó | `sudo pacman -S msodbcsql` de nuevo, o registra a mano el `.ini` del paquete |
| `[unixODBC][Driver Manager]Data source name not found` | Nombre del driver mal escrito | Usa exactamente `ODBC Driver 18 for SQL Server` |
| `sqlcmd: command not found` | Falta `mssql-tools` | `pacman -Ql mssql-tools \| grep bin`; instala el paquete AUR |
| `sqlcmd: error while loading shared libraries: libodbc.so.2` | Falta unixODBC | `sudo pacman -S unixodbc` |
| `SSL Provider: certificate verify failed` | Certificado autofirmado | Añade `TrustServerCertificate=yes` a la cadena |
| `Login failed for user 'sa'` | Contraseña distinta, autenticación solo Windows | Revisa la contraseña; habilita *Mixed Mode* en SQL Server |
| `TCP Provider: Error code 35` / `Connection refused` | SQL Server no escucha o firewall | `podman ps`, `podman logs eventia-sql`, `ss -lntp \| grep 1433` |
| `Invalid object name 'Eventos'` | Base vacía | Carga `Eventia_DB.sql` en `Eventia_DB` |
| Acentos como `Ã³` | Conversión UTF-8/UTF-16 incorrecta | Aplica el parche de `SqlUtf8.h`; comprueba que usas `CadenaODBC` |
| `static assertion failed: CaracterODBC debe medir lo mismo que SQLWCHAR` | `SQL_WCHART_CONVERT` definido | No definas esa macro; si tu distro la define, ajusta `CaracterODBC` a `wchar_t` |
| `undefined reference to SQLDriverConnectW` | No se enlazó ODBC | Instala `unixodbc`; verifica `find_package(ODBC)` y `ODBC::ODBC` |
| `Could not find a package configuration file provided by "Crow"` | vcpkg/toolchain no configurado | `echo $VCPKG_ROOT`, borra `build/`, vuelve a configurar |
| `ninja: command not found` | Falta Ninja | `sudo pacman -S ninja` |
| Port de vcpkg falla por `cmake_minimum_required` con CMake 4 | Port antiguo | `export CMAKE_POLICY_VERSION_MINIMUM=3.5` y reintenta |
| `sqlservr: This program requires a machine with at least 2000 megabytes of memory` | Poca RAM libre | Libera memoria o aumenta la RAM de la VM |
| SQL Server no arranca en ARM | Imagen solo `amd64` | `podman run --platform linux/amd64 ...` o `azure-sql-edge` |
| `permission denied` al usar Docker | Usuario sin grupo `docker` | `sudo usermod -aG docker $USER` y vuelve a iniciar sesión |
| Puerto 1433 ocupado | Otro SQL Server/contenedor | `sudo ss -lntp \| grep 1433`; detén el proceso o cambia el mapeo (`-p 1434:1433`) y la cadena |
| El contenedor no arranca tras reiniciar | Podman rootless sin systemd | `podman start eventia-sql` o configura `podman-restart`/Quadlet |

### Depuración de la conexión ODBC

```bash
# Ver configuración de unixODBC
odbcinst -j

# Probar el driver directamente
echo "SELECT 1" | isql -v "ODBC Driver 18 for SQL Server" sa 'Eventia#2026'

# Ver la ruta real del driver registrado
odbcinst -q -d -n "ODBC Driver 18 for SQL Server"

# Comprobar dependencias del driver
ldd /opt/microsoft/msodbcsql18/lib64/libmsodbcsql-18.*.so.* | grep "not found"
```

`isql` viene en el paquete `unixodbc`.

---

## 11. Alternativas si el driver de Microsoft falla

### 11.1 FreeTDS (paquete nativo de Arch)

```bash
sudo pacman -S --needed freetds unixodbc
```

En Arch, la librería ODBC de FreeTDS está en `/usr/lib/libtdsodbc.so` y **no se instala** `libtdsS.so` (setup). Añade a `/etc/odbcinst.ini`:

```ini
[FreeTDS]
Description=FreeTDS ODBC driver
Driver=/usr/lib/libtdsodbc.so
UsageCount=1
```

> Si tu versión de FreeTDS sí incluyera una librería de setup, puedes añadir `Setup=/usr/lib/libtdsS.so`. Verifica con `pacman -Ql freetds | grep tds`.

Cadena de conexión:

```
Driver={FreeTDS};Server=127.0.0.1;Port=1433;TDS_Version=7.4;Database=Eventia_DB;UID=sa;PWD=Eventia#2026;Encrypt=off;
```

> FreeTDS es un **plan B**. El driver 18 de Microsoft es el recomendado porque es el que usa el proyecto en Windows. FreeTDS puede tener diferencias con TLS y con algunos tipos; pruébalo con la verificación de acentos.

### 11.2 Distrobox/toolbox con Ubuntu

Si el paquete AUR del driver no instala limpiamente en tu versión de Arch, ejecuta el proyecto dentro de un contenedor Ubuntu (donde el driver sí está soportado):

```bash
sudo pacman -S --needed distrobox podman

distrobox create --name eventia-ubuntu --image ubuntu:24.04
distrobox enter eventia-ubuntu
```

Dentro del contenedor:

```bash
sudo apt update
sudo apt install -y build-essential cmake ninja-build git curl zip unzip tar \
    pkg-config unixodbc-dev
# Instala msodbcsql18 siguiendo los pasos de Ubuntu 24.04 de Microsoft
# Clona/copia el proyecto y compila con CMake
```

Distrobox comparte la red del host por defecto, así que `127.0.0.1:1433` llega al SQL Server de Arch. Esta ruta es la más robusta si Arch da problemas con el driver.

### 11.3 Cambiar de motor de base de datos

**No recomendado** para esta entrega: el código usa T-SQL específico (`OUTPUT INSERTED.Id`, `ISNULL`, `TOP`, etc.). Migrar a PostgreSQL implicaría reescribir consultas y el manejo de identidad. Solo tiene sentido si el curso lo permite y hay tiempo.

---

## 12. Checklist final

### Infraestructura

- [ ] Arch actualizado por completo (`sudo pacman -Syu`) sin intervenciones pendientes.
- [ ] `base-devel`, `cmake`, `ninja`, `unixodbc` y `freetds` instalados.
- [ ] `VCPKG_ROOT` definido y `vcpkg version` funciona.
- [ ] `msodbcsql` y `mssql-tools` instalados desde AUR.
- [ ] `odbcinst -q -d` lista el driver 18.
- [ ] SQL Server corriendo (Podman/Docker o Windows en red).
- [ ] Base `Eventia_DB` con las 7 tablas.

### Código

- [ ] `CMakeLists.txt`, `CMakePresets.json` y `vcpkg.json` creados.
- [ ] `SqlUtf8.h` reescrito.
- [ ] `Conexion.h` sin `windows.h` ni `#pragma comment`.
- [ ] `wstring` → `CadenaODBC` en los 8 `*Database.cpp`.
- [ ] `localtime_s` reemplazado.
- [ ] `Main.cpp` lee `EVENTIA_DB_CONN`.
- [ ] `cmake --build --preset linux-debug` termina sin errores.

### Funcional

- [ ] Backend escucha en 18080.
- [ ] Frontend carga en 5500.
- [ ] Login y CRUD funcionan.
- [ ] Acentos correctos.
- [ ] CORS correcto.
- [ ] Reportes funcionan.

### Seguridad y mantenimiento

- [ ] La contraseña de `sa` **no** está en el repositorio (usa variable de entorno).
- [ ] `build/` y `db/*.bak` no se suben a GitHub (idealmente añade un `.gitignore`).
- [ ] Documentado cómo arrancar SQL Server tras reiniciar (Podman restart/Quadlet o Docker restart).

---

## 13. Anexo A — Bloque completo de comandos

Copia y ajusta la ruta del repositorio:

```bash
# ---------- 1. Sistema y paquetes ----------
sudo pacman -Syu
sudo pacman -S --needed \
    base-devel cmake ninja git curl zip unzip tar \
    pkgconf unixodbc freetds podman

# ---------- 2. vcpkg ----------
git clone https://github.com/microsoft/vcpkg.git ~/vcpkg
~/vcpkg/bootstrap-vcpkg.sh -disableMetrics
echo 'export VCPKG_ROOT="$HOME/vcpkg"' >> ~/.bashrc
echo 'export PATH="$PATH:$VCPKG_ROOT"' >> ~/.bashrc
source ~/.bashrc

# ---------- 3. Driver ODBC (AUR) ----------
cd ~
git clone https://aur.archlinux.org/msodbcsql.git
cd msodbcsql && makepkg -si && cd ~
git clone https://aur.archlinux.org/mssql-tools.git
cd mssql-tools && makepkg -si && cd ~
odbcinst -q -d
sqlcmd -?

# ---------- 4. SQL Server en Podman ----------
podman run -d --name eventia-sql \
  -e ACCEPT_EULA=Y \
  -e MSSQL_SA_PASSWORD='Eventia#2026' \
  -e MSSQL_PID=Developer \
  -p 1433:1433 \
  -v eventia_mssql:/var/opt/mssql \
  mcr.microsoft.com/mssql/server:2022-latest

# Esperar y crear la base
podman exec -it eventia-sql /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P 'Eventia#2026' -C \
  -Q "IF DB_ID('Eventia_DB') IS NULL CREATE DATABASE Eventia_DB;"

# Cargar el esquema exportado desde SSMS
# podman cp db/Eventia_DB.sql eventia-sql:/tmp/
# podman exec -it eventia-sql /opt/mssql-tools18/bin/sqlcmd \
#   -S localhost -U sa -P 'Eventia#2026' -C -d Eventia_DB -i /tmp/Eventia_DB.sql

# ---------- 5. Proyecto ----------
cd ~/Eventia
cmake --preset linux-debug
cmake --build --preset linux-debug

# ---------- 6. Ejecutar ----------
export EVENTIA_DB_CONN='Driver={ODBC Driver 18 for SQL Server};Server=127.0.0.1,1433;Database=Eventia_DB;UID=sa;PWD=Eventia#2026;TrustServerCertificate=yes;'
./build/linux-debug/Eventia
```

Frontend en otra terminal:

```bash
cd ~/Eventia
python3 -m http.server 5500 --directory Web
```

---

## 14. Anexo B — Diferencias Windows vs Arch

| Tema | Windows (actual) | Arch (destino) |
|---|---|---|
| Compilador | MSVC (cl.exe) | GCC / Clang |
| Build | MSBuild (`Eventia.vcxproj`) | CMake + Ninja |
| Dependencias | vcpkg `x64-windows` | vcpkg `x64-linux` |
| ODBC | `odbc32.lib` (SDK de Windows) | `unixODBC` + `msodbcsql` (AUR) |
| Cabeceras ODBC | Windows SDK | `/usr/include/sql.h` (paquete `unixodbc`) |
| Cadena de conexión | `Server=.\SERVER01` | `Server=127.0.0.1,1433` |
| Unicode ODBC | `wchar_t` de 2 bytes | `char16_t` de 2 bytes |
| `localtime_s` | Nativo MSVC | `localtime_r` |
| SQL Server | Servicio local | Contenedor Podman/Docker o equipo Windows |
| Firewall | Windows Firewall | Ninguno por defecto; `ufw`/`firewalld`/`nftables` si lo instalas |
| SELinux/AppArmor | No aplica | SELinux no activo por defecto en Arch |
| Servir frontend | Abrir HTML / IIS | `python3 -m http.server` o nginx |
| Contenedores | Docker Desktop (opcional) | Podman (nativo) o Docker |
| Gestor de paquetes | winget / instaladores | `pacman` + AUR (`makepkg`) |
| Modelo de versiones | Estable | Rolling release |

---

## Referencias útiles

- CrowCpp: <https://crowcpp.org/>
- vcpkg: <https://learn.microsoft.com/vcpkg/>
- Driver ODBC 18 para Linux: <https://learn.microsoft.com/sql/connect/odbc/linux-mac/installing-the-microsoft-odbc-driver-for-sql-server>
- AUR `msodbcsql`: <https://aur.archlinux.org/packages/msodbcsql>
- AUR `mssql-tools`: <https://aur.archlinux.org/packages/mssql-tools>
- SQL Server en contenedores: <https://learn.microsoft.com/sql/linux/sql-server-linux-docker-container-deployment>
- unixODBC: <http://www.unixodbc.org/>
- Podman en Arch: <https://wiki.archlinux.org/title/Podman>
- Quadlet: <https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html>
- Docker en Arch: <https://wiki.archlinux.org/title/Docker>
- FreeTDS: <https://www.freetds.org/>

---

**Fin de la guía.** Si algo de tu entorno difiere (versión de Arch, ARM, SQL Server remoto), ajusta los comandos correspondientes y conserva este documento como referencia del port.
