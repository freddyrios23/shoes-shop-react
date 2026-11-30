
import { Card, Row, Col } from 'react-bootstrap';

import Text from '../atoms/Text';
import Button from '../atoms/Button';

function SuccessPayContent({ compra, volverATienda }) {
  return (
    <Card className="p-5 shadow-sm border-success">

      {/* Mensaje de confirmación */}
      <Text variant="h1" className="text-success mb-3">
        ¡Compra realizada con éxito!
      </Text>

      <Text variant="p" className="lead">
        Gracias por comprar en Shoes Shop.
        Tu pedido ya está siendo procesado.
      </Text>

      {/* Información de la boleta */}
      {compra ? (
        <div className="mt-4 text-start">

          <hr />

          <Text variant="h3" className="mb-3">
            Detalles de tu compra
          </Text>

          <Row className="mb-3">
            <Col xs={6}>
              <strong>Número de boleta:</strong>
            </Col>
            <Col xs={6}>
              #{compra.boletaId}
            </Col>
          </Row>

          <Row className="mb-3">
            <Col xs={6}>
              <strong>Fecha:</strong>
            </Col>
            <Col xs={6}>
              {compra.fecha}
            </Col>
          </Row>

          <Row className="mb-3">
            <Col xs={6}>
              <strong>Cantidad de productos:</strong>
            </Col>
            <Col xs={6}>
              {compra.cantidad}
            </Col>
          </Row>

          <Row className="mb-3">
            <Col xs={6}>
              <strong>Estado:</strong>
            </Col>
            <Col xs={6}>
              {compra.estado}
            </Col>
          </Row>

          <hr />

          <Row>
            <Col xs={6}>
              <strong>Total pagado:</strong>
            </Col>
            <Col xs={6}>
              <strong className="text-success">
                ${Number(compra.total).toLocaleString('es-CL')}
              </strong>
            </Col>
          </Row>

        </div>
      ) : (
        <p className="text-muted mt-3">
          No hay información de una compra disponible.
        </p>
      )}

      {/* Volver a la tienda */}
      <div className="mt-4">
        <Button variant="primary" onClick={volverATienda}>
          Volver a la tienda
        </Button>
      </div>

    </Card>
  );
}

export default SuccessPayContent;
