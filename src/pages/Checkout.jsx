
import { useState, useEffect } from 'react';
import { Container } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

import CheckoutContent from '../components/organims/CheckoutContent';
import api from '../services/api';

import {
  obtenerMetodosPago,
  obtenerMetodosEnvio,
  obtenerComunas
} from '../services/catalogosService';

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

function Checkout() {
  const navigate = useNavigate();

  // Recuperar usuario autenticado
  const [usuarioActivo] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('usuarioActivo') || 'null'
      );
    } catch {
      return null;
    }
  });

  // Datos del cliente
  const [rut, setRut] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState(usuarioActivo?.email || '');
  const [calle, setCalle] = useState('');

  // Selecciones del checkout
  const [comuna, setComuna] = useState('');
  const [metodoPago, setMetodoPago] = useState('');
  const [metodoEnvio, setMetodoEnvio] = useState('');

  // Catálogos del backend
  const [metodosPago, setMetodosPago] = useState([]);
  const [metodosEnvio, setMetodosEnvio] = useState([]);
  const [comunas, setComunas] = useState([]);

  // Estados de carga y errores
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [errorCatalogos, setErrorCatalogos] = useState('');
  const [procesandoCompra, setProcesandoCompra] = useState(false);

  // Cargar catálogos
  useEffect(() => {
    const cargarCatalogos = async () => {
      try {
        setCargandoCatalogos(true);
        setErrorCatalogos('');

        const [pagos, envios, listaComunas] = await Promise.all([
          obtenerMetodosPago(),
          obtenerMetodosEnvio(),
          obtenerComunas()
        ]);

        setMetodosPago(Array.isArray(pagos) ? pagos : []);
        setMetodosEnvio(Array.isArray(envios) ? envios : []);
        setComunas(Array.isArray(listaComunas) ? listaComunas : []);


        // MOSTRAR LOS DATOS RECIBIDOS
        console.log("COMUNAS:", listaComunas);
        console.log("MÉTODOS DE PAGO:", pagos);
        console.log("MÉTODOS DE ENVÍO:", envios);






      } catch (error) {
        console.error('Error al cargar catálogos:', error);

        setErrorCatalogos(
          'No se pudieron cargar los métodos de pago, envío y comunas.'
        );
      } finally {
        setCargandoCatalogos(false);
      }
    };

    cargarCatalogos();
  }, []);

  // Recuperar carrito
  let cartItems = [];

  try {
    const datosGuardados = localStorage.getItem('carrito');
    cartItems = datosGuardados ? JSON.parse(datosGuardados) : [];

    if (!Array.isArray(cartItems)) {
      cartItems = [];
    }
  } catch (error) {
    console.error('Error al recuperar el carrito:', error);
    cartItems = [];
  }

  // Calcular total
  const total = cartItems.reduce((acumulado, item) => {
    const cantidad = Number(item.cantidad) || 1;
    const precio = Number(item.precio) || 0;

    return acumulado + precio * cantidad;
  }, 0);

  // Validaciones
  const soloLetrasRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
  const correoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const telefonoRegex = /^\+?[0-9]{8,15}$/;

  // Procesar compra
  const realizarPago = async (e) => {
    e.preventDefault();

    if (procesandoCompra) return;

    // Verificar autenticación
    const token = localStorage.getItem('token');

    if (!token || !usuarioActivo?.email) {
      alert('Debes iniciar sesión para realizar una compra.');
      navigate('/login');
      return;
    }

    // Verificar carrito
    if (cartItems.length === 0) {
      alert('Tu carrito está vacío.');
      navigate('/products');
      return;
    }

    // Verificar campos obligatorios
    if (
      !rut.trim() ||
      !nombre.trim() ||
      !telefono.trim() ||
      !correo.trim() ||
      !calle.trim() ||
      !comuna ||
      !metodoPago ||
      !metodoEnvio
    ) {
      alert('Por favor completa todos los campos obligatorios.');
      return;
    }

    // Validar RUT
    if (!validarRut(rut)) {
      alert('El RUT ingresado no es válido.');
      return;
    }

    // Validar nombre
    if (!soloLetrasRegex.test(nombre.trim())) {
      alert('El nombre solo debe contener letras.');
      return;
    }

    // Validar apellido
    if (apellido.trim() && !soloLetrasRegex.test(apellido.trim())) {
      alert('El apellido solo debe contener letras.');
      return;
    }

    // Validar teléfono
    if (!telefonoRegex.test(telefono.replace(/[\s-]/g, ''))) {
      alert('Por favor ingresa un teléfono válido.');
      return;
    }

    // Validar correo
    if (!correoRegex.test(correo.trim()) || correo.includes('..')) {
      alert('Por favor ingresa un correo válido.');
      return;
    }

    // Preparar datos para CompraRequestDTO
    const compra = {
      rut: rut.trim().replace(/\./g, '').toUpperCase(),
      nombre: `${nombre.trim()} ${apellido.trim()}`.trim(),
      telefono: telefono.trim(),

      // El backend utiliza el correo autenticado mediante JWT
      correo: usuarioActivo.email,

      direccion: calle.trim(),
      comunaId: Number(comuna),
      metodoPagoId: Number(metodoPago),
      metodoEnvioId: Number(metodoEnvio),

      productos: cartItems.map((item) => ({
        zapatillaId: Number(item.id),
        cantidad: Number(item.cantidad) || 1
      }))
    };

    try {
      setProcesandoCompra(true);

      // Axios agrega automáticamente el JWT mediante el interceptor
      const respuesta = await api.post('/api/v1/compras', compra);

      console.log('Compra registrada:', respuesta.data);

      // Vaciar carrito después de confirmar la compra
      localStorage.removeItem('carrito');

      alert('¡Tu compra fue registrada correctamente!');

      // Ir a página de éxito
      navigate('/pago-exitoso', {
        state: {
          compra: respuesta.data
        }
      });

    } catch (error) {
      console.error('Error al registrar compra:', error);

      if (error.response?.status === 401) {
        alert('Tu sesión expiró. Inicia sesión nuevamente.');
        localStorage.removeItem('token');
        localStorage.removeItem('usuarioActivo');
        navigate('/login');
        return;
      }

      if (error.response?.status === 403) {
        alert('No tienes permisos para realizar esta compra.');
        return;
      }

      const mensaje =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === 'string'
          ? error.response.data
          : 'No se pudo registrar la compra. Intenta nuevamente.');

      alert(mensaje);

    } finally {
      setProcesandoCompra(false);
    }
  };

  return (
    <Container className="my-5">
      <CheckoutContent
        rut={rut}
        setRut={setRut}
        nombre={nombre}
        setNombre={setNombre}
        apellido={apellido}
        setApellido={setApellido}
        telefono={telefono}
        setTelefono={setTelefono}
        correo={correo}
        setCorreo={setCorreo}
        calle={calle}
        setCalle={setCalle}
        comuna={comuna}
        setComuna={setComuna}
        metodoPago={metodoPago}
        setMetodoPago={setMetodoPago}
        metodoEnvio={metodoEnvio}
        setMetodoEnvio={setMetodoEnvio}
        metodosPago={metodosPago}
        metodosEnvio={metodosEnvio}
        comunas={comunas}
        cargandoCatalogos={cargandoCatalogos}
        errorCatalogos={errorCatalogos}
        procesandoCompra={procesandoCompra}
        total={total}
        realizarPago={realizarPago}
      />
    </Container>
  );
}

export default Checkout;
