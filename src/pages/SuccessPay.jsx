
import { Container } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';

import SuccessPayContent from '../components/organims/SuccessPayContent';

function SuccessPay() {
  const navigate = useNavigate();
  const location = useLocation();

  // Recuperar los datos enviados desde Checkout.jsx
  const compra = location.state?.compra;

  const volverATienda = () => {
    navigate('/products');
  };

  return (
    <Container className="my-5 text-center">
      <SuccessPayContent
        compra={compra}
        volverATienda={volverATienda}
      />
    </Container>
  );
}

export default SuccessPay;
