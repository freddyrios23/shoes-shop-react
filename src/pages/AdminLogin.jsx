import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function AdminLogin() {
    const [usuario, setUsuario] = useState('');
    const [clave, setClave] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const navigate = useNavigate();

    async function ingresar(e) {
        e.preventDefault();
        setError('');

        if (!usuario.trim() || !clave) {
            setError('Ingresa tu correo y contraseña');
            return;
        }

        try {
            setCargando(true);

            // Iniciar sesión utilizando el backend
            const respuesta = await api.post('/api/v1/auth/login', {
                email: usuario.trim(),
                password: clave
            });

            const datos = respuesta.data;

            // Comprobar que la cuenta sea administradora
            if (datos.role !== 'ADMIN') {
                setError('Esta cuenta no tiene permisos de administrador.');
                return;
            }

            // Guardar el JWT y los datos del administrador
            localStorage.setItem('token', datos.token);
            localStorage.setItem('usuarioActivo', JSON.stringify(datos));

            alert(`¡Bienvenido administrador ${datos.nombre}!`);

            navigate('/Adminmode');

        } catch (err) {
            console.error('Error al iniciar sesión:', err);

            setError(
                err.response?.data ||
                'Usuario o contraseña incorrectos.'
            );
        } finally {
            setCargando(false);
        }
    }

    return (
        <div className="auth-wrapper">
            <h1 className="auth-title">Modo administrador</h1>

            <div className="auth-box">
                <form onSubmit={ingresar}>

                    {error && (
                        <div className="auth-error-msg">
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="form-group">
                        <label
                            className="form-label"
                            htmlFor="admin-usuario"
                        >
                            Correo electrónico
                        </label>

                        <input
                            id="admin-usuario"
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
                        <label
                            className="form-label"
                            htmlFor="admin-clave"
                        >
                            Contraseña
                        </label>

                        <input
                            id="admin-clave"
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
                        {cargando ? 'Ingresando...' : 'Ingresar'}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default AdminLogin;
