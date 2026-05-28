-- Esquema TurnoBot (alineado con Prisma en backend/prisma/schema.prisma)
-- Telegram → n8n → Backend API → PostgreSQL

CREATE TABLE usuarios (
  id            SERIAL PRIMARY KEY,
  telegram_id   BIGINT NOT NULL UNIQUE,
  nombre        VARCHAR(120),
  estado        VARCHAR(50) NOT NULL DEFAULT 'idle',
  fecha_temp    DATE,
  hora_temp     TIME,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE horarios (
  id            SERIAL PRIMARY KEY,
  hora          TIME NOT NULL,
  activo        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE feriados (
  id            SERIAL PRIMARY KEY,
  fecha         DATE NOT NULL UNIQUE,
  nombre        VARCHAR(120) NOT NULL,
  tipo          VARCHAR(30) NOT NULL DEFAULT 'nacional',
  activo        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_feriados_fecha ON feriados(fecha);

CREATE TABLE turnos (
  id            SERIAL PRIMARY KEY,
  usuario_id    INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  fecha         DATE NOT NULL,
  hora          TIME NOT NULL,
  estado        VARCHAR(30) NOT NULL DEFAULT 'reservado',
  observaciones TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (fecha, hora)
);

CREATE TABLE historial_eventos (
  id            SERIAL PRIMARY KEY,
  telegram_id   BIGINT NOT NULL,
  evento        VARCHAR(100) NOT NULL,
  detalle       TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE admin_users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(30) NOT NULL DEFAULT 'admin',
  activo        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE configuracion_sistema (
  id            SERIAL PRIMARY KEY,
  clave         VARCHAR(100) NOT NULL UNIQUE,
  valor         TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE auditoria (
  id            SERIAL PRIMARY KEY,
  admin_email   VARCHAR(255),
  accion        VARCHAR(120) NOT NULL,
  entidad       VARCHAR(120) NOT NULL,
  detalle       TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_usuarios_telegram ON usuarios(telegram_id);
CREATE INDEX idx_usuarios_estado ON usuarios(estado);
CREATE INDEX idx_turnos_fecha ON turnos(fecha);
CREATE INDEX idx_turnos_usuario ON turnos(usuario_id);
CREATE INDEX idx_historial_telegram ON historial_eventos(telegram_id);
