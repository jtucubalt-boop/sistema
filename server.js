const express = require('express');
const session = require('express-session');
const path = require('path');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();

app.use(cors());
app.use(express.json());
app.use(session({
  secret: 'clave-secreta',
  resave: false,
  saveUninitialized: true
}));

app.use(express.static(path.join(__dirname, 'public')));

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'registro_computadoras',
  password: '12345678',
  port: 5432,
});

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Error de conexión con PostgreSQL:', err);
  } else {
    console.log('✅ Conexión exitosa con PostgreSQL:', res.rows);
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/dashboard', (req, res) => {
  if (!req.session.usuario) return res.redirect('/');
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/usuario-logueado', (req, res) => {
  if (req.session.usuario) {
    res.send(`Bienvenido, ${req.session.usuario}`);
  } else {
    res.status(401).send('No hay sesión activa');
  }
});

app.post('/logout', (req, res) => {
  req.session.destroy();
  res.send('Sesión cerrada');
});

app.post('/login', async (req, res) => {
  const { usuario, clave } = req.body;
  try {
    const result = await pool.query('SELECT * FROM usuarios WHERE usuario = $1 AND clave = $2', [usuario, clave]);
    if (result.rows.length > 0) {
      req.session.usuario = usuario;
      res.status(200).json({ acceso: true });
    } else {
      res.status(401).json({ acceso: false });
    }
  } catch (err) {
    console.error('❌ Error en login:', err);
    res.status(500).send('Error en el servidor');
  }
});

app.get('/computadoras', async (req, res) => {
  if (!req.session.usuario) return res.status(401).send('No autorizado');
  try {
    const resultado = await pool.query('SELECT * FROM computadoras');
    res.json(resultado.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al obtener computadoras');
  }
});

app.post('/computadoras', async (req, res) => {
  if (!req.session.usuario) return res.status(401).send('No autorizado');
  const { nombre, marca, almacenamiento, ram, descripcion, estado } = req.body;
  try {
    await pool.query(
      'INSERT INTO computadoras (nombre, marca, almacenamiento, ram, descripcion, estado) VALUES ($1, $2, $3, $4, $5, $6)',
      [nombre, marca, almacenamiento, ram, descripcion, estado]
    );
    res.status(201).send('Computadora agregada');
  } catch (err) {
    console.error('❌ Error al agregar computadora:', err);
    res.status(500).send('Error al agregar computadora');
  }
});

app.delete('/computadoras/:id', async (req, res) => {
  if (!req.session.usuario) return res.status(401).send('No autorizado');
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM computadoras WHERE id = $1', [id]);
    res.send('Computadora eliminada');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al eliminar computadora');
  }
});

app.listen(3000, () => {
  console.log('✅ Servidor corriendo en http://localhost:3000');
});
