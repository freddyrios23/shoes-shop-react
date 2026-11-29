
import { useState } from "react";
import { Card } from "react-bootstrap";
import Image from "../atoms/Image";
import Button from "../atoms/Button";
import CardBody from "./CardBody";
import { useNavigate } from "react-router-dom";
import { agregarProducto } from "../../services/carritoService";

function ProductCard({ product }) {
    const navigate = useNavigate();

    // Obtener la imagen, independientemente de su formato
    const imagenProducto = product.image || product.imagen || "/img/Adidas.jpg";

    // Controlar si la imagen presenta algún error
    const [imagenError, setImagenError] = useState(false);

    // Agregar producto al carrito
    const agregarAlCarrito = () => {
        agregarProducto({
            id: product.id,
            nombre: product.name || product.nombre,
            precio: product.price ?? product.precio,
            imagen: imagenProducto,
            descripcion: product.description || product.descripcion || ""
        });

        alert("¡Producto agregado al carrito!");
    };

    return (
        <Card className="m-2 h-100">

            {/* Fotografía del producto */}
            <Image
                src={imagenError ? "/img/Adidas.jpg" : imagenProducto}
                alt={product.name || product.nombre}
                className="product-image"
                onError={() => setImagenError(true)}
            />

            <Card.Body>

                {/* Información del producto */}
                <CardBody
                    title={product.name || product.nombre}
                    description={product.description || product.descripcion}
                    price={product.price ?? product.precio}
                />

                {/* Botones */}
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
