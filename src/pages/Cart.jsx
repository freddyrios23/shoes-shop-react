
import { useState, useEffect } from 'react';
import { Container, Table, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

import Button from '../components/atoms/Button';
import Image from '../components/atoms/Image';

function Cart() {
  const navigate = useNavigate();

  // Recuperamos el carrito de forma segura desde localStorage
  const [cartItems, setCartItems] = useState(() => {
    try {
      const datosGuardados = localStorage.getItem('carrito');
      const productos = datosGuardados ? JSON.parse(datosGuardados) : [];

      // Comprobamos que los datos sean una lista
      return Array.isArray(productos) ? productos : [];
    } catch (error) {
      console.error('Error al recuperar el carrito:', error);
      return [];
    }
  });

  // Bloquea el acceso al carrito si no se inició sesión
  useEffect(() => {
    const usuarioActivo = localStorage.getItem('usuarioActivo');

    if (!usuarioActivo) {
      alert('Debes iniciar sesión para ver y acceder al carrito de compras.');
      navigate('/login');
    }
  }, [navigate]);

  // Guardamos los cambios del carrito en localStorage
  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(cartItems));
  }, [cartItems]);

  // Aumentar la cantidad de un producto
  const sumarCantidad = (posicion) => {
    const copia = [...cartItems];

    const cantidadActual = Number(copia[posicion].cantidad) || 1;
    copia[posicion] = {
      ...copia[posicion],
      cantidad: cantidadActual + 1
    };

    setCartItems(copia);
  };

  // Disminuir la cantidad sin permitir valores menores a 1
  const restarCantidad = (posicion) => {
    const copia = [...cartItems];

    const cantidadActual = Number(copia[posicion].cantidad) || 1;

    if (cantidadActual > 1) {
      copia[posicion] = {
        ...copia[posicion],
        cantidad: cantidadActual - 1
      };

      setCartItems(copia);
    }
  };

  // Eliminar un producto del carrito
  const eliminarProducto = (posicionABorrar) => {
    const nuevaLista = cartItems.filter(
      (item, index) => index !== posicionABorrar
    );

    setCartItems(nuevaLista);
  };

  // Vaciar completamente el carrito
  const vaciarCarrito = () => {
    setCartItems([]);
  };

  // Calcular el total de la compra
  const total = cartItems.reduce((acumulado, item) => {
    const cantidad = Number(item.cantidad) || 1;
    const precio = Number(item.precio) || 0;

    return acumulado + (precio * cantidad);
  }, 0);

  // Ir al proceso de pago
  const irAPagar = () => {
    navigate('/checkout');
  };

  // Mostrar mensaje cuando el carrito está vacío
  if (cartItems.length === 0) {
    return (
      <Container className="my-5 text-center">
        <h1>Carrito de Compras</h1>
        <p>El carrito está vacío por ahora.</p>

        <Button
          variant="primary"
          onClick={() => navigate('/products')}
        >
          Volver a la tienda
        </Button>
      </Container>
    );
  }

  return (
    <Container className="my-4 cart-container">

      <Alert variant="info">
        <strong>¡Carrito de compras página Shoes Shop!</strong>
      </Alert>

      <h1 className="mb-4">Carrito de Compras</h1>

      <Table striped bordered hover responsive="md" className="cart-table">
        <thead>
          <tr>
            <th>Imagen</th>
            <th>Nombre</th>
            <th>Precio</th>
            <th>Cantidad</th>
            <th>Subtotal</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {cartItems.map((item, index) => {
            const cantidad = Number(item.cantidad) || 1;
            const precio = Number(item.precio) || 0;
            const subtotal = precio * cantidad;

            return (
              <tr key={item.id ?? index}>

                <td className="cart-image-cell">
                  <Image
                    src={item.imagen}
                    alt={item.nombre}
                    className="cart-product-image"
                    style={{
                      width: '50px',
                      height: '50px',
                      objectFit: 'contain'
                    }}
                  />
                </td>

                <td>{item.nombre}</td>

                <td>${precio.toLocaleString('es-CL')}</td>

                <td>
                  <div className="d-flex align-items-center gap-2">

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => restarCantidad(index)}
                    >
                      -
                    </Button>

                    <span>{cantidad}</span>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => sumarCantidad(index)}
                    >
                      +
                    </Button>

                  </div>
                </td>

                <td>${subtotal.toLocaleString('es-CL')}</td>

                <td>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => eliminarProducto(index)}
                  >
                    Eliminar
                  </Button>
                </td>

              </tr>
            );
          })}
        </tbody>
      </Table>

      <div className="text-end mt-4">

        <h3>Total: ${total.toLocaleString('es-CL')}</h3>

        <div className="d-flex justify-content-end gap-2 mt-3">

          <Button variant="secondary" onClick={vaciarCarrito}>
            Vaciar
          </Button>

          <Button variant="success" onClick={irAPagar}>
            Comprar ahora
          </Button>

        </div>
      </div>

    </Container>
  );
}

export default Cart;
