DROP TABLE IF EXISTS computadoras;

CREATE TABLE computadoras (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  marca TEXT,
  almacenamiento TEXT,
  ram TEXT,
  descripcion TEXT,
  estado TEXT
);


