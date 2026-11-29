
import Text from "../atoms/Text";

function CardBody({ title, description, price }) {

    // Convertimos el precio a número para evitar errores
    const precioFormateado = (Number(price) || 0).toLocaleString("es-CL");

    return (
        <>
            {/* Nombre del producto */}
            <Text variant="h5">{title}</Text>

            {/* Descripción del producto */}
            <Text variant="p">
                {description || "Zapatillas disponibles en Shoes Shop."}
            </Text>

            {/* Precio en formato chileno */}
            <Text variant="span" className="text-muted">
                ${precioFormateado}
            </Text>
        </>
    );
}

export default CardBody;
