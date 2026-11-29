
import { Card } from "react-bootstrap";
import Image from "../atoms/Image";
import Button from "../atoms/Button";
import CardBody from "./CardBody";
import { useNavigate } from "react-router-dom";
import { agregarProducto } from "../../services/carritoService";

function ProductCard({ product }) {
    const navigate = useNavigate();

    // Agregamos el producto utilizando el servicio
    const agregarAlCarrito = () => {
        agregarProducto({
            id: product.id,
            nombre: product.name,
            precio: product.price,
            imagen: product.image,
            descripcion: product.description || ""
        });

        alert("¡Producto agregado al carrito!");
    };

    return (
        <Card className="m-2 h-100">
            <Image
                src={product.image}
                alt={product.name}
                className="product-image"
            />

            <Card.Body>
                <CardBody
                    title={product.name}
                    description={product.description}
                    price={product.price}
                />

                <div className="d-flex gap-2 mt-auto">
                    <Button
                        variant="primary"
                        onClick={() => navigate(`/products/${product.id}`)}
                    >
                        Ver detalles
                    </Button>

                    <Button
                        variant="success"
                        onClick={agregarAlCarrito}
                    >
                        Añadir
                    </Button>
                </div>
            </Card.Body>
        </Card>
    );
}

export default ProductCard;
