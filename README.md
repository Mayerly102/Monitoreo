CoreMonitor TI v1.0

Sistema web monolítico modular para el monitoreo de infraestructura tecnológica con distintos sistemas operativos, recolección periódica de métricas (CPU, memoria RAM, almacenamiento, tráfico de red y uptime), evaluación de umbrales con notificaciones SMTP, cierre documentado de incidentes y control de acceso basado en roles (RBAC).

Requisitos previos

• Docker (v29.9.2 o superior) y Docker Compose (v2.x o superior) para ejecutar la base de datos, el servidor API y la interfaz web.
• Node.js (v26.15) instalado en cada servidor remoto donde se ejecutará el agente de recolección (agente.js).

Estructura del proyecto

• /backend: Servidor API REST desarrollado en Node.js 26 y Express 5.3.
• /frontend: Interfaz web operativa construida en React 19.3 con hojas de estilo CSS separadas.
• /agent: Agente de recolección periódica (agente.js) apoyado en systeminformation y axios.
• docker-compose.yml: Archivo de orquestación para PostgreSQL 16 (America/Bogota), backend y frontend.

Instalación y ejecución paso a paso


1. Clonar el repositorio

bash
git clone https://github.com/Mayerly102/Monitoreo.git](https://github.com/Mayerly102/Monitoreo/tree/actualizacion1)
cd Monitoreo


2. Configurar las variables de entorno

Crea un archivo .env en la raíz del proyecto tomando como base .env.example y completa tus parámetros locales (sin subir credenciales reales al repositorio):
env
# Base de datos PostgreSQL 16
DB_HOST=db
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_clave_segura
DB_NAME=Monitoreo
TZ=America/Bogota

# Servidor API y autenticación
PORT=4000
JWT_SECRET=tu_clave_secreta_jwt

# Configuración SMTP para alertas por correo
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu_correo_pruebas@gmail.com
SMTP_PASS=tu_clave_aplicacion_smtp
Usa el código con precaución.

3. Levantar los servicios centrales con Docker Compose

Ejecuta el siguiente comando desde la raíz del proyecto para construir e iniciar la base de datos PostgreSQL 16, el servidor API y la aplicación web:
bash
docker compose up -d --build
Usa el código con precaución.
Verifica que los contenedores estén activos:
bash
docker compose ps
Usa el código con precaución.

4. Acceder a la plataforma web y registrar un servidor

1. Abre tu navegador en http://localhost:3000 
2. Inicia sesión con una cuenta de administrador configurada en la base Monitoreo.
3. Ingresa al módulo Monitoring, haz clic en + Nuevo Servidor, registra el equipo remoto seleccionando su sistema operativo y copia el token_agente generado.

5. Instalar y ejecutar el agente en el servidor monitoreado

En el servidor remoto (Windows o Linux) con Node.js 26 instalado, copia la carpeta /agent, instala las dependencias y arranca el proceso:
bash
cd agent
npm install
Usa el código con precaución.
Configura la URL del servidor API y el token_agente obtenido en el paso anterior (mediante variables de entorno o archivo .env local del agente):
env
API_URL=http://<IP_DEL_SERVIDOR_API>:4000/api/metrics
AGENT_TOKEN=<PEGAR_AQUI_EL_TOKEN_AGENTE>
Usa el código con precaución.
Inicia la recolección periódica (envío cada 5 segundos):
bash
node agente.js
Usa el código con precaución.

Verificación de funcionamiento

• En el módulo Monitoring, el estado del servidor cambiará automáticamente de Inactivo a Activo al recibir las muestras cada 5 s.
• En Dashboards, se visualizarán en tiempo real los indicadores de CPU, memoria RAM, disco, tráfico de red y uptime.
