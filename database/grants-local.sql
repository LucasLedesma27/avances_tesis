-- Ejecutar en pgAdmin conectado como postgres, base de datos "turnos"
-- Después de schema.sql o cuando el dueño de las tablas no es "tesis"

GRANT CONNECT ON DATABASE turnos TO tesis;
GRANT USAGE, CREATE ON SCHEMA public TO tesis;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO tesis;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO tesis;

ALTER TABLE IF EXISTS usuarios OWNER TO tesis;
ALTER TABLE IF EXISTS horarios OWNER TO tesis;
ALTER TABLE IF EXISTS turnos OWNER TO tesis;
ALTER TABLE IF EXISTS historial_eventos OWNER TO tesis;
ALTER TABLE IF EXISTS admin_users OWNER TO tesis;
ALTER TABLE IF EXISTS configuracion_sistema OWNER TO tesis;
ALTER TABLE IF EXISTS auditoria OWNER TO tesis;
ALTER TABLE IF EXISTS feriados OWNER TO tesis;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO tesis;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO tesis;
