import api from "./api.js";

// Obtener los métodos de pago disponibles
export const obtenerMetodosPago = async () => {
    const respuesta = await api.get("/api/v1/metodo_pago");

    return respuesta.data || [];
};

// Obtener los métodos de envío disponibles
export const obtenerMetodosEnvio = async () => {
    const respuesta = await api.get("/api/v1/metodos_envio");

    return respuesta.data || [];
};

// Obtener las comunas disponibles
export const obtenerComunas = async () => {
    const respuesta = await api.get("/api/v1/comunas");

    return respuesta.data || [];
};
