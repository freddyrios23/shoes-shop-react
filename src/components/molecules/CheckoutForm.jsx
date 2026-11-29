
import React from 'react';
import { Form } from 'react-bootstrap';
import { Input } from '../atoms/Input';
import Button from '../atoms/Button';
import Text from '../atoms/Text';

function CheckoutForm({
  rut,
  setRut,
  nombre,
  setNombre,
  apellido,
  setApellido,
  telefono,
  setTelefono,
  correo,
  setCorreo,
  calle,
  setCalle,
  comuna,
  setComuna,
  metodoPago,
  setMetodoPago,
  metodoEnvio,
  setMetodoEnvio,
  metodosPago,
  metodosEnvio,
  comunas,
  cargandoCatalogos,
  errorCatalogos,
  total,
  realizarPago
}) {
  // Obtener el identificador y nombre de cada opción
  // Se utilizan los campos habituales de nuestros catálogos.
  const obtenerId = (item) => item.id;
  const obtenerNombre = (item) =>
    item.nombre || item.descripcion || item.nombreComuna || 'Opción';

  return (
    <Form onSubmit={realizarPago}>

      {/* RUT */}
      <Form.Group className="mb-3">
        <Form.Label>RUT</Form.Label>
        <Input
          type="text"
          value={rut}
          onChange={(e) => setRut(e.target.value)}
          placeholder="Ej: 12.345.678-5"
          required
        />
        <Form.Text className="text-muted">
          Ingresa tu RUT con o sin puntos.
        </Form.Text>
      </Form.Group>

      {/* Nombre y apellido */}
      <div className="row mt-3">
        <div className="col-md-6 mb-3">
          <Form.Label>Nombre</Form.Label>
          <Input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ingresa tu nombre"
            required
          />
        </div>

        <div className="col-md-6 mb-3">
          <Form.Label>Apellido</Form.Label>
          <Input
            type="text"
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
            placeholder="Ingresa tu apellido"
          />
        </div>
      </div>

      {/* Teléfono */}
      <Form.Group className="mb-3">
        <Form.Label>Teléfono</Form.Label>
        <Input
          type="tel"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          placeholder="Ej: +56912345678"
          required
        />
      </Form.Group>

      {/* Correo */}
      <Form.Group className="mb-3">
        <Form.Label>Correo electrónico</Form.Label>
        <Input
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="ejemplo@correo.com"
          required
        />
      </Form.Group>

      {/* Dirección */}
      <Form.Group className="mb-3">
        <Form.Label>Calle y número</Form.Label>
        <Input
          type="text"
          value={calle}
          onChange={(e) => setCalle(e.target.value)}
          placeholder="Ej: Av. Las Condes 1234"
          required
        />
      </Form.Group>

      {/* Comuna */}
      <Form.Group className="mb-3">
        <Form.Label>Comuna</Form.Label>
        <Form.Select
          value={comuna}
          onChange={(e) => setComuna(e.target.value)}
          required
          disabled={cargandoCatalogos}
        >
          <option value="">Selecciona una comuna</option>

          {comunas.map((item) => (
            <option key={obtenerId(item)} value={obtenerId(item)}>
              {obtenerNombre(item)}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      {/* Método de pago */}
      <Form.Group className="mb-3">
        <Form.Label>Método de pago</Form.Label>
        <Form.Select
          value={metodoPago}
          onChange={(e) => setMetodoPago(e.target.value)}
          required
          disabled={cargandoCatalogos}
        >
          <option value="">Selecciona un método de pago</option>

          {metodosPago.map((item) => (
            <option key={obtenerId(item)} value={obtenerId(item)}>
              {obtenerNombre(item)}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      {/* Método de envío */}
      <Form.Group className="mb-3">
        <Form.Label>Método de envío</Form.Label>
        <Form.Select
          value={metodoEnvio}
          onChange={(e) => setMetodoEnvio(e.target.value)}
          required
          disabled={cargandoCatalogos}
        >
          <option value="">Selecciona un método de envío</option>

          {metodosEnvio.map((item) => (
            <option key={obtenerId(item)} value={obtenerId(item)}>
              {obtenerNombre(item)}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      {cargandoCatalogos && (
        <p className="text-muted">Cargando opciones...</p>
      )}

      {errorCatalogos && (
        <p className="text-danger">{errorCatalogos}</p>
      )}

      <hr className="my-4" />

      {/* Total y botón */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
        <Text variant="h3">
          Total a Pagar: ${Number(total).toLocaleString('es-CL')}
        </Text>

        <Button variant="success" type="submit">
          Pagar ahora ${Number(total).toLocaleString('es-CL')}
        </Button>
      </div>

    </Form>
  );
}

export default CheckoutForm;
