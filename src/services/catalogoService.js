
import productosIniciales from "../data/products";
import { obtenerZapatillas } from "./zapatillasService";

// Normaliza los nombres para poder comparar productos.
const normalizarNombre = (nombre = "") => {
    return nombre
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]/g, "");
};

// Busca si una zapatilla del backend ya existe en el catálogo local.
const buscarProductoLocal = (producto) => {
    const nombreBackend = normalizarNombre(
        producto.nombre || producto.name
    );

    return productosIniciales.find((local) => {
        const nombreLocal = normalizarNombre(local.nombre);

        return nombreLocal === nombreBackend;
    });
};

// Convierte los productos del backend al formato que utiliza React.
const adaptarProducto = (producto) => {
    const productoLocal = buscarProductoLocal(producto);

    // Si existe localmente, conserva su imagen original.
    // Si es nuevo, utiliza la imagen guardada en PostgreSQL.
    const imagen =
        productoLocal?.imagen ||
        producto.imagen ||
        producto.image ||
        "";

    return {
        id: producto.id,
        nombre: producto.nombre || producto.name || "Zapatilla",
        name: producto.nombre || producto.name || "Zapatilla",
        precio: producto.precio ?? producto.price ?? 0,
        price: producto.precio ?? producto.price ?? 0,
        imagen: imagen,
        image: imagen,
        descripcion: producto.descripcion || producto.description || "",
        description: producto.descripcion || producto.description || ""
    };
};

// Obtiene el catálogo completo: productos locales y del backend.
export const obtenerCatalogoCompleto = async () => {
    try {
        const respuesta = await obtenerZapatillas();

        // Extrae la lista de productos de la respuesta HATEOAS.
        const productosBackend =
            respuesta?._embedded?.zapatillaDTOList || [];

        // Adapta los productos recibidos desde PostgreSQL.
        const productosAPI = productosBackend.map(adaptarProducto);

        // Identifica los nombres que ya vienen desde el backend.
        const nombresBackend = productosAPI.map((producto) =>
            normalizarNombre(producto.nombre)
        );

        // Agrega los productos locales que todavía no están en PostgreSQL.
        const productosLocalesRestantes = productosIniciales
            .filter((producto) => {
                return !nombresBackend.includes(
                    normalizarNombre(producto.nombre)
                );
            })
            .map((producto) => ({
                ...producto,
                name: producto.nombre,
                price: producto.precio,
                image: producto.imagen,
                description: producto.descripcion || ""
            }));

        return [...productosAPI, ...productosLocalesRestantes];

    } catch (error) {
        console.error("Error al obtener el catálogo:", error);

        // Si el backend falla, muestra los 24 productos locales.
        return productosIniciales.map((producto) => ({
            ...producto,
            name: producto.nombre,
            price: producto.precio,
            image: producto.imagen,
            description: producto.descripcion || ""
        }));
    }
};
