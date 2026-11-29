
import Text from "../atoms/Text";
import Image from "../atoms/Image";
import Button from "../atoms/Button";
import { useNavigate } from "react-router-dom";
import { agregarProducto } from "../../services/carritoService";

function ProductDetailContent({ producto }) {
    const navigate = useNavigate();

    // Agregamos el producto utilizando el servicio
    const agregarAlCarrito = () => {
        agregarProducto(producto);
        alert("¡Producto agregado al carrito!");
    };

    const precio = Number(producto.precio) || 0;

    return (
        <div className="container my-5">
            <div className="row align-items-center">

                <div className="col-md-6">
                    <Image
                        src={producto.imagen}
                        alt={producto.nombre}
                        className="img-fluid"
                    />
                </div>

                <div className="col-md-6">
                    <Text variant="h1">
                        {producto.nombre}
                    </Text>

                    <Text variant="h3" className="text-primary">
                        ${precio.toLocaleString("es-CL")}
                    </Text>

                    <Text variant="p">
                        {producto.descripcion ||
                            "Zapatillas disponibles en Shoes Shop."}
                    </Text>

                    <div className="d-flex gap-2 mt-3">
                        <Button
                            variant="success"
                            onClick={agregarAlCarrito}
                        >
                            Añadir al carrito
                        </Button>

                        <Button
                            variant="secondary"
                            onClick={() => navigate("/products")}
                        >
                            Volver a productos
                        </Button>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default ProductDetailContent;
