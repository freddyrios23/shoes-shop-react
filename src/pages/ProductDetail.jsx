
import { useParams } from "react-router-dom";
import ProductDetailContent from "../components/organims/ProductDetailContent";
import Text from "../components/atoms/Text";

function ProductDetail({
    productos = [],
    cargando = false,
    errorApi = ""
}) {
    // Obtenemos el ID desde la URL
    const { id } = useParams();

    // Mientras esperamos los productos de la API
    if (cargando) {
        return (
            <div className="container my-5">
                <Text variant="h3">
                    Cargando producto...
                </Text>
            </div>
        );
    }

    // Si ocurrió un error al cargar la API
    if (errorApi) {
        return (
            <div className="container my-5">
                <div className="alert alert-warning">
                    {errorApi}
                </div>
            </div>
        );
    }

    // Buscamos el producto según su ID
    const producto = productos.find(
        (item) => String(item.id) === String(id)
    );

    // Si no existe el producto
    if (!producto) {
        return (
            <div className="container my-5">
                <Text variant="h2">
                    Producto no encontrado
                </Text>
            </div>
        );
    }

    // Mostramos el detalle del producto
    return <ProductDetailContent producto={producto} />;
}

export default ProductDetail;
