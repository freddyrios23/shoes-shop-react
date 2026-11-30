
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

// Validar RUT chileno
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

    if (multiplicador > 7) multiplicador = 2;
  }

  const resto = 11 - (suma % 11);

  let digitoCalculado;

  if (resto === 11) digitoCalculado = '0';
  else if (resto === 10) digitoCalculado = 'K';
  else digitoCalculado = String(resto);

  return digitoIngresado === digitoCalculado;
}

function Register() {
  const [usuario, setUsuario] = useState('');
  const [rut, setRut] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [confirmarClave, setConfirmarClave] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();

  async function registrarse(e) {
    e.preventDefault();
    setError('');

    if (
      !usuario.trim() ||
      !rut.trim() ||
      !correo.trim() ||
      !clave ||
      !confirmarClave
    ) {
      setError('Debes completar todos los campos');
      return;
    }

    if (!validarRut(rut)) {
      setError('El RUT ingresado no es válido');
      return;
    }

    const correoNormalizado = correo.trim().toLowerCase();
    const correoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!correoRegex.test(correoNormalizado) || correoNormalizado.includes('..')) {
      setError('Ingresa un correo electrónico válido');
      return;
    }

    if (clave.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    if (clave !== confirmarClave) {
      setError('Las contraseñas no coinciden');
      return;
    }

    try {
      setCargando(true);

      // Enviamos los datos al backend
      await api.post('/api/v1/auth/register', {
        nombre: usuario.trim(),
        email: correoNormalizado,
        password: clave
      });

      alert('¡Registro exitoso! Ahora puedes iniciar sesión.');
      navigate('/login');

    } catch (err) {
      console.error('Error al registrar usuario:', err);

      const mensaje = err.response?.data;

      setError(
        typeof mensaje === 'string'
          ? mensaje
          : 'No se pudo completar el registro. Verifica los datos.'
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <h1 className="auth-title">Registrarse</h1>

      <div className="auth-box">
        <form onSubmit={registrarse}>

          {error && (
            <div className="auth-error-msg">
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="register-usuario">
              Nombre de usuario
            </label>

            <input
              id="register-usuario"
              type="text"
              className="form-input"
              placeholder="Ej. Juan Pérez"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />
          </div>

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

          <button
            type="submit"
            className="btn-pill"
            disabled={cargando}
          >
            {cargando ? 'Registrando...' : 'Registrarse'}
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
