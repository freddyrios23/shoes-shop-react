
import productosOriginales from "../../data/products";
import ProductCard from "../molecules/ProductCard";

// Recibimos los productos, búsqueda y límite
function ProductList({
    productos = productosOriginales,
    busqueda = "",
    limite
}) {

    // Normalizamos el texto de búsqueda
    const textoBusqueda = busqueda.trim().toLowerCase();

    // Filtramos por nombre o marca
    const productosFiltrados = productos.filter((producto) => {
        const nombre = (producto.nombre || "").toLowerCase();
        const marca = (producto.nombreMarca || "").toLowerCase();

        return (
            nombre.includes(textoBusqueda) ||
            marca.includes(textoBusqueda)
        );
    });

    // Aplicamos límite si corresponde
    const productosMostrados = limite
        ? productosFiltrados.slice(0, limite)
        : productosFiltrados;

    return (
        <div className="container my-4">
            <div className="row g-4">

                {productosMostrados.map((producto) => (
                    <div
                        className="col-12 col-sm-6 col-lg-4"
                        key={producto.id}
                    >
                        <ProductCard
                            product={{
                                id: producto.id,
                                name: producto.nombre,
                                price: producto.precio,
                                image: producto.imagen,
                                description: producto.descripcion || ""
                            }}
                        />
                    </div>
                ))}

            </div>

            {/* Mensaje cuando no hay resultados */}
            {productosFiltrados.length === 0 && (
                <p className="text-center mt-4">
                    No se encontraron productos.
                </p>
            )}
        </div>
    );
}

export default ProductList;
