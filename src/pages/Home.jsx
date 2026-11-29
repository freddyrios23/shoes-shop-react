
import Text from "../components/atoms/Text";
import ProductList from "../components/organims/ProductList";

function Home({ productos = [] }) {
    return (
        <>
            {/* Título principal */}
            <Text variant="h1" className="text-center mt-4 home-title">
                Bienvenidos a Shoes Shop
            </Text>

            {/* Descripción de la tienda */}
            <Text variant="p" className="text-center home-description">
                Tu estilo, tus zapatillas. Encuentra el par perfecto para cada ocasión.
            </Text>

            {/* Productos destacados del backend */}
            <Text variant="h2" className="text-center featured-title">
                Productos destacados
            </Text>

            <ProductList
                productos={productos}
                limite={3}
            />
        </>
    );
}

export default Home;
