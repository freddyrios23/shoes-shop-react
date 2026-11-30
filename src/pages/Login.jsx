
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/atoms/Button';

function Login() {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [mostrarAdmin, setMostrarAdmin] = useState(false);
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();

  async function iniciarSesion(e) {
    e.preventDefault();
    setError('');

    if (!usuario.trim() || !clave) {
      setError('Ingresa tu correo y contraseña');
      return;
    }

    try {
      setCargando(true);

      // Enviamos las credenciales al backend
      const respuesta = await api.post('/api/v1/auth/login', {
        email: usuario.trim(),
        password: clave
      });

      const datos = respuesta.data;

      // Guardamos el JWT para las siguientes peticiones
      localStorage.setItem('token', datos.token);

      // Guardamos los datos del usuario autenticado
      localStorage.setItem('usuarioActivo', JSON.stringify(datos));

      alert(`¡Bienvenido/a ${datos.nombre}!`);

      // Conservamos la navegación actual
      navigate('/cart');

    } catch (err) {
      console.error('Error al iniciar sesión:', err);

      setError(
        err.response?.data ||
        'No se pudo iniciar sesión. Revisa tus credenciales.'
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <h1 className="auth-title">Iniciar sesión</h1>

      <div className="auth-box">
        <form onSubmit={iniciarSesion}>
          {error && (
            <div className="auth-error-msg">
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-usuario">
              Correo electrónico
            </label>

            <input
              id="login-usuario"
              type="email"
              className="form-input"
              placeholder="Ingresa tu correo"
              value={usuario}
              onChange={(e) => {
                setUsuario(e.target.value);
                setError('');
              }}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-clave">
              Contraseña
            </label>

            <input
              id="login-clave"
              type="password"
              className="form-input"
              placeholder="Ingresa tu contraseña"
              value={clave}
              onChange={(e) => {
                setClave(e.target.value);
                setError('');
              }}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn-pill"
            disabled={cargando}
          >
            {cargando ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="auth-link-text">
          <span>¿No tienes cuenta?</span>
          <Link to="/register">Regístrate</Link>
        </div>

        <div className="text-center mt-3">
          <span
            onClick={() => setMostrarAdmin(!mostrarAdmin)}
            style={{ cursor: 'pointer' }}
          >
            ⚙️
          </span>

          {mostrarAdmin && (
            <Button onClick={() => navigate('/admin-login')}>
              Modo administrador
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
