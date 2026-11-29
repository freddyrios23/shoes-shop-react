
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// Validar RUT
function validarRut(rut) {
  const rutLimpio = rut
    .replace(/\./g, '')
    .replace(/-/g, '')
    .toUpperCase();

  if (!/^[0-9]{7,8}[0-9K]$/.test(rutLimpio)) {
    return false;
  }

  const cuerpo = rutLimpio.slice(0, -1);
  const digitoIngresado = rutLimpio.slice(-1);

  let suma = 0;
  let multiplicador = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador++;

    if (multiplicador > 7) {
      multiplicador = 2;
    }
  }

  const resto = 11 - (suma % 11);

  let digitoCalculado;

  if (resto === 11) {
    digitoCalculado = '0';
  } else if (resto === 10) {
    digitoCalculado = 'K';
  } else {
    digitoCalculado = String(resto);
  }

  return digitoIngresado === digitoCalculado;
}

function Register() {
  const [usuario, setUsuario] = useState('');
  const [rut, setRut] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [confirmarClave, setConfirmarClave] = useState('');

  const navigate = useNavigate();

  function registrarse(e) {
    e.preventDefault();

    // Validar campos obligatorios
    if (
      !usuario.trim() ||
      !rut.trim() ||
      !correo.trim() ||
      !clave ||
      !confirmarClave
    ) {
      alert('Debes completar todos los campos');
      return;
    }

    // Validar RUT
    if (!validarRut(rut)) {
      alert('El RUT ingresado no es válido.');
      return;
    }

    // Validar correo
    const correoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!correoRegex.test(correo) || correo.includes('..')) {
      alert('Ingresa un correo electrónico válido');
      return;
    }

    // Validar contraseña
    if (clave.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    // Confirmar contraseña
    if (clave !== confirmarClave) {
      alert('Las contraseñas no coinciden');
      return;
    }

    // Recuperar usuarios guardados
    let usuarios = [];

    try {
      usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

      if (!Array.isArray(usuarios)) {
        usuarios = [];
      }
    } catch (error) {
      console.error('Error al recuperar usuarios:', error);
      usuarios = [];
    }

    // Normalizar datos para comparar
    const usuarioNormalizado = usuario.trim().toLowerCase();
    const correoNormalizado = correo.trim().toLowerCase();

    const rutNormalizado = rut
      .replace(/\./g, '')
      .replace(/-/g, '')
      .toUpperCase();

    // Verificar usuario duplicado
    const usuarioExiste = usuarios.some(
      (u) => u.usuario.toLowerCase() === usuarioNormalizado
    );

    if (usuarioExiste) {
      alert('Este nombre de usuario ya está registrado');
      return;
    }

    // Verificar RUT duplicado
    const rutExiste = usuarios.some((u) => {
      const rutGuardado = u.rut
        .replace(/\./g, '')
        .replace(/-/g, '')
        .toUpperCase();

      return rutGuardado === rutNormalizado;
    });

    if (rutExiste) {
      alert('Este RUT ya se encuentra registrado');
      return;
    }

    // Verificar correo duplicado
    const correoExiste = usuarios.some(
      (u) => u.correo.toLowerCase() === correoNormalizado
    );

    if (correoExiste) {
      alert('Este correo electrónico ya está registrado');
      return;
    }

    // Crear nuevo usuario
    const nuevoUsuario = {
      usuario: usuario.trim(),
      rut: rut.trim(),
      correo: correoNormalizado,
      clave: clave
    };

    // Guardar usuario
    usuarios.push(nuevoUsuario);

    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    alert('¡Registro exitoso!');

    navigate('/login');
  }

  return (
    <div className="auth-wrapper">
      <h1 className="auth-title">Registrarse</h1>

      <div className="auth-box">
        <form onSubmit={registrarse}>

          {/* Nombre de usuario */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-usuario">
              Nombre de usuario
            </label>

            <input
              id="register-usuario"
              type="text"
              className="form-input"
              placeholder="Ej. juanperez"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              autoComplete="username"
            />
          </div>

          {/* RUT */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-rut">
              RUT
            </label>

            <input
              id="register-rut"
              type="text"
              className="form-input"
              placeholder="12.345.678-5"
              value={rut}
              onChange={(e) => setRut(e.target.value)}
            />
          </div>

          {/* Correo */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-correo">
              Correo electrónico
            </label>

            <input
              id="register-correo"
              type="email"
              className="form-input"
              placeholder="ejemplo@correo.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              autoComplete="email"
            />
          </div>

          {/* Contraseña */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-clave">
              Contraseña
            </label>

            <input
              id="register-clave"
              type="password"
              className="form-input"
              placeholder="Mínimo 8 caracteres"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          {/* Confirmar contraseña */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-confirmar">
              Confirmar contraseña
            </label>

            <input
              id="register-confirmar"
              type="password"
              className="form-input"
              placeholder="Repite tu contraseña"
              value={confirmarClave}
              onChange={(e) => setConfirmarClave(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          <button type="submit" className="btn-pill">
            Registrarse
          </button>

        </form>

        <div className="auth-link-text">
          <span>¿Ya tienes cuenta?</span>
          <Link to="/login">Inicia sesión</Link>
        </div>

      </div>
    </div>
  );
}

export default Register;
