CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(30) UNIQUE NOT NULL,
    nombre VARCHAR(50) NOT NULL,
    icono VARCHAR(10),
    descripcion TEXT
);

INSERT INTO roles (codigo, nombre, icono, descripcion) VALUES
('superadmin', 'Super Admin', '👑', 'Control total de la plataforma, configuración de servidores y gestión de usuarios.'),
('admin', 'Administrador', '🛡️', 'Administración de hosts, configuración de alertas (triggers) y análisis.'),
('usuario', 'Usuario', '👤', 'Visualización de tableros de monitoreo en tiempo real y descarga de reportes.')
ON CONFLICT (codigo) DO NOTHING;

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    cargo VARCHAR(80),
    rol_id INTEGER NOT NULL REFERENCES roles(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    activo BOOLEAN DEFAULT TRUE,
    ultimo_acceso TIMESTAMP NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO usuarios (nombre, email, password, cargo, rol_id, activo) VALUES
('Mayerly Monroy', 'superadmin@empresa.com', '123456', 'Arquitecta TI / Super Admin', 1, TRUE),
('Carlos Mendoza', 'admin@empresa.com', '123456', 'Ingeniero NOC', 2, TRUE),
('Ana Torres', 'usuario@empresa.com', '123456', 'Analista de Soporte', 3, TRUE)
ON CONFLICT (email) DO NOTHING;
