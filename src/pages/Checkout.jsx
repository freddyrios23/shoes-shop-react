
import { useState, useEffect } from 'react';
import { Container } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

import CheckoutContent from '../components/organims/CheckoutContent';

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

  // Datos del cliente
  const [rut, setRut] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [calle, setCalle] = useState('');

  // Selecciones del checkout
  const [comuna, setComuna] = useState('');
  const [metodoPago, setMetodoPago] = useState('');
  const [metodoEnvio, setMetodoEnvio] = useState('');

  // Catálogos obtenidos desde el backend
  const [metodosPago, setMetodosPago] = useState([]);
  const [metodosEnvio, setMetodosEnvio] = useState([]);
  const [comunas, setComunas] = useState([]);

  // Estados de carga y errores
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [errorCatalogos, setErrorCatalogos] = useState('');

  // Cargar catálogos desde Spring Boot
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

  // Recuperar productos del carrito
  const datosGuardados = localStorage.getItem('carrito');

  let cartItems = [];

  try {
    cartItems = datosGuardados ? JSON.parse(datosGuardados) : [];

    if (!Array.isArray(cartItems)) {
      cartItems = [];
    }
  } catch (error) {
    console.error('Error al recuperar el carrito:', error);
    cartItems = [];
  }

  // Calcular total de los productos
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
  const realizarPago = (e) => {
    e.preventDefault();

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

    // Validar apellido si fue ingresado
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
    if (!correoRegex.test(correo) || correo.includes('..')) {
      alert('Por favor ingresa un correo válido.');
      return;
    }

    // Por ahora solo validamos los datos.
    // La conexión con POST /api/v1/compras se agregará después.
    alert('Los datos del checkout fueron validados correctamente.');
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
        total={total}
        realizarPago={realizarPago}
      />
    </Container>
  );
}

export default Checkout;
