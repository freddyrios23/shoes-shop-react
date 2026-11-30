import { useParams } from "react-router-dom";
import ProductDetailContent from "../components/organims/ProductDetailContent";
import Text from "../components/atoms/Text";

function ProductDetail({
    productos = [],
    cargando = false,
    errorApi = ""
}) {
    const { id } = useParams();

    // Mientras se cargan los productos
    if (cargando) {
        return (
            <div className="container my-5">
                <Text variant="h3">
                    Cargando producto...
                </Text>
            </div>
        );
    }

    // Si ocurre un error al cargar los productos
    if (errorApi) {
        return (
            <div className="container my-5">
                <div className="alert alert-warning">
                    {errorApi}
                </div>
            </div>
        );
    }

    // Buscar el producto por su ID
    const producto = productos.find(
        (item) => String(item.id) === String(id)
    );

    if (!producto) {
        return (
            <div className="container my-5">
                <Text variant="h2">
                    Producto no encontrado
                </Text>
            </div>
        );
    }

    return <ProductDetailContent producto={producto} />;
}

export default ProductDetail;
