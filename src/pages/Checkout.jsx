
import { useState } from 'react';
import { Container } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import CheckoutContent from '../components/organims/CheckoutContent';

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

function Checkout() {
  const navigate = useNavigate();

  // Estados del formulario
  const [rut, setRut] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [correo, setCorreo] = useState('');
  const [calle, setCalle] = useState('');
  const [comuna, setComuna] = useState('');

  // Recuperar productos del carrito
  const datosGuardados = localStorage.getItem('carrito');

  let cartItems = [];

  try {
    cartItems = datosGuardados ? JSON.parse(datosGuardados) : [];
    if (!Array.isArray(cartItems)) cartItems = [];
  } catch (error) {
    console.error('Error al recuperar el carrito:', error);
    cartItems = [];
  }

  // Calcular total de la compra
  const total = cartItems.reduce((acumulado, item) => {
    const cantidad = Number(item.cantidad) || 1;
    const precio = Number(item.precio) || 0;

    return acumulado + precio * cantidad;
  }, 0);

  // Validación de nombres y apellidos
  const soloLetrasRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

  // Procesar compra
  const realizarPago = (e) => {
    e.preventDefault();

    // Comprobar que el carrito tenga productos
    if (cartItems.length === 0) {
      alert('Tu carrito está vacío.');
      navigate('/products');
      return;
    }

    // Comprobar campos obligatorios
    if (!rut.trim() || !nombre.trim() || !correo.trim() || !calle.trim()) {
      alert('Por favor completa los campos principales.');
      return;
    }

    // Validar RUT
    if (!validarRut(rut)) {
      alert('El RUT ingresado no es válido. Revisa el dígito verificador.');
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

    // Validar correo
    const correoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!correoRegex.test(correo) || correo.includes('..')) {
      alert('Por favor ingresa un correo válido.');
      return;
    }

    // Confirmar compra
    localStorage.removeItem('carrito');
    navigate('/pago-exitoso');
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
        correo={correo}
        setCorreo={setCorreo}
        calle={calle}
        setCalle={setCalle}
        comuna={comuna}
        setComuna={setComuna}
        total={total}
        realizarPago={realizarPago}
      />
    </Container>
  );
}

export default Checkout;
