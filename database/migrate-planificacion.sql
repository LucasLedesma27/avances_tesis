-- Ejecutar en pgAdmin sobre la base "turnos" (usuario tesis)
-- Planificación automática: tabla feriados + configuración

CREATE TABLE IF NOT EXISTS feriados (
  id            SERIAL PRIMARY KEY,
  fecha         DATE NOT NULL UNIQUE,
  nombre        VARCHAR(120) NOT NULL,
  tipo          VARCHAR(30) NOT NULL DEFAULT 'nacional',
  activo        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feriados_fecha ON feriados(fecha);

INSERT INTO configuracion_sistema (clave, valor, created_at, updated_at)
VALUES
  ('trabaja_sabado', 'false', NOW(), NOW()),
  ('trabaja_domingo', 'false', NOW(), NOW()),
  ('frecuencia_agenda', 'diaria', NOW(), NOW()),
  ('meses_planificacion', '3', NOW(), NOW())
ON CONFLICT (clave) DO NOTHING;

-- Feriados nacionales Argentina 2026 (ejemplo; el seed/backend sincroniza el resto)
INSERT INTO feriados (fecha, nombre, tipo, activo) VALUES
  ('2026-01-01', 'Año Nuevo', 'nacional', true),
  ('2026-02-16', 'Carnaval', 'nacional', true),
  ('2026-02-17', 'Carnaval', 'nacional', true),
  ('2026-04-03', 'Viernes Santo', 'nacional', true),
  ('2026-05-25', 'Día de la Revolución de Mayo', 'trasladable', true),
  ('2026-07-09', 'Día de la Independencia', 'trasladable', true),
  ('2026-12-25', 'Navidad', 'nacional', true)
ON CONFLICT (fecha) DO NOTHING;
