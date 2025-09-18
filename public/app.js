async function mostrarUsuario() {
  try {
    const res = await fetch('/usuario-logueado');
    if (res.status === 401) {
      console.warn('No hay sesión activa. Redirigiendo...');
      return window.location.href = '/';
    }
    const nombre = await res.text();
    document.getElementById('bienvenida').textContent = nombre;
  } catch (err) {
    console.error('❌ Error al verificar sesión:', err);
    window.location.href = '/';
  }
}


// Cerrar sesión
document.getElementById('logout').addEventListener('click', async () => {
  await fetch('/logout', { method: 'POST' });
  window.location.href = '/';
});

// Cargar computadoras
async function cargarComputadoras() {
  try {
    const res = await fetch('/computadoras');
    if (res.status === 401) return window.location.href = '/';
    const data = await res.json();

    const tbody = document.getElementById('tabla-body');
    tbody.innerHTML = '';
    data.forEach(comp => {
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>${comp.nombre}</td>
        <td>${comp.marca}</td>
        <td>${comp.almacenamiento}</td>
        <td>${comp.ram}</td>
        <td>${comp.descripcion}</td>
        <td>${comp.estado}</td>
        <td><button onclick="eliminar(${comp.id})">Eliminar</button></td>
      `;
      tbody.appendChild(fila);
    });
  } catch (err) {
    console.error('❌ Error al cargar computadoras:', err);
  }
}
cargarComputadoras();

// Agregar computadora
document.getElementById('formulario').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nueva = {
    nombre: document.getElementById('nombre').value,
    marca: document.getElementById('marca').value,
    almacenamiento: document.getElementById('almacenamiento').value,
    ram: document.getElementById('ram').value,
    descripcion: document.getElementById('descripcion').value,
    estado: document.getElementById('estado').value
  };

  if (!nueva.nombre || !nueva.marca || !nueva.almacenamiento || !nueva.ram || !nueva.descripcion || !nueva.estado) {
    alert('⚠️ Todos los campos son obligatorios');
    return;
  }

  try {
    const res = await fetch('/computadoras', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nueva)
    });

    if (res.ok) {
      cargarComputadoras();
      e.target.reset();
    } else {
      alert('❌ Error al agregar computadora');
    }
  } catch (err) {
    console.error('❌ Error al enviar datos:', err);
  }
});

// Eliminar computadora
async function eliminar(id) {
  if (!confirm('¿Eliminar esta computadora?')) return;
  try {
    const res = await fetch(`/computadoras/${id}`, { method: 'DELETE' });
    if (res.ok) {
      cargarComputadoras();
    } else {
      alert('❌ Error al eliminar');
    }
  } catch (err) {
    console.error('❌ Error al eliminar:', err);
  }
}
async function cargarComputadoras() {
  try {
    const res = await fetch('/computadoras');
    if (res.status === 401) {
      console.warn('No autorizado. Redirigiendo...');
      return window.location.href = '/';
    }
    const data = await res.json();
    // renderizar tabla...
  } catch (err) {
    console.error('❌ Error al cargar computadoras:', err);
  }
}
