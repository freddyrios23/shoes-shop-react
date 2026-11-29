
// Recuperamos los productos guardados en el carrito
export const obtenerCarrito = () => {
    try {
        const datosGuardados = localStorage.getItem("carrito");

        if (!datosGuardados) {
            return [];
        }

        const carrito = JSON.parse(datosGuardados);

        return Array.isArray(carrito) ? carrito : [];
    } catch (error) {
        console.error("Error al obtener el carrito:", error);
        return [];
    }
};

// Agregamos un producto al carrito
export const agregarProducto = (producto) => {
    const carrito = obtenerCarrito();

    // Buscamos si el producto ya existe
    const productoExistente = carrito.find(
        (item) => String(item.id) === String(producto.id)
    );

    if (productoExistente) {
        // Aumentamos su cantidad
        productoExistente.cantidad =
            Math.max(1, Number(productoExistente.cantidad) || 1) + 1;
    } else {
        // Agregamos el producto con cantidad inicial 1
        carrito.push({
            ...producto,
            cantidad: 1
        });
    }

    // Guardamos el carrito actualizado
    localStorage.setItem("carrito", JSON.stringify(carrito));

    return carrito;
};
