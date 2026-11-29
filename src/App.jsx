
import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import NavBar from "./components/organims/Navbar";
import Footer from "./components/organims/Footer";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import SuccessPay from "./pages/SuccessPay";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Adminmode from "./pages/AdminMode";
import Contact from "./pages/Contact";
import About from "./pages/About";
import AdminLogin from "./pages/AdminLogin";

// Importamos los productos locales como respaldo
import productosIniciales from "./data/products";

// Importamos la función que consulta Spring Boot
import { obtenerZapatillas } from "./services/zapatillasService";

function App() {

    // Estado que almacena los productos
    const [productos, setProductos] = useState(productosIniciales);

    // Estado para controlar la carga
    const [cargando, setCargando] = useState(true);

    // Estado para guardar posibles errores
    const [errorApi, setErrorApi] = useState("");

    // Se ejecuta cuando se inicia la aplicación
    useEffect(() => {

        const cargarProductos = async () => {

            try {
                // Solicitamos las zapatillas al backend
                const respuesta = await obtenerZapatillas();

                // Spring HATEOAS entrega los elementos dentro de _embedded
                const lista = respuesta?._embedded?.zapatillaDTOList || [];

                // Adaptamos los datos del backend al formato del frontend
                const productosAPI = lista.map((elemento) => {

                    const producto = elemento;

                    // Buscamos el producto local correspondiente
                    const productoLocal = productosIniciales.find(
                        (p) => String(p.id) === String(producto.id)
                    );

                    return {
                        id: producto.id,
                        nombre: producto.nombre,
                        precio: producto.precio,

                        // Imagen de la API o imagen local de respaldo
                        imagen: producto.imagen ||
                            productoLocal?.imagen ||
                            "/img/Adidas.jpg",

                        // Descripción de la API o descripción local
                        descripcion: producto.descripcion ||
                            productoLocal?.descripcion ||
                            ""
                    };
                });

                // Actualizamos los productos con los datos de la API
                setProductos(productosAPI);

                // Limpiamos posibles errores anteriores
                setErrorApi("");

            } catch (error) {

                console.error("Error al cargar productos:", error);

                // Conservamos los productos locales si falla el backend
                setProductos(productosIniciales);

                setErrorApi(
                    "No se pudo conectar con el servidor. Mostrando productos de respaldo."
                );

            } finally {

                // Finalizamos el estado de carga
                setCargando(false);
            }
        };

        cargarProductos();

    }, []);

    return (
        <>
            <NavBar />

            <Routes>

                {/* Página principal */}
                <Route
                    path="/"
                    element={<Home />}
                />

                {/* Catálogo de productos */}
                <Route
                    path="/products"
                    element={
                        <Products
                            productos={productos}
                            cargando={cargando}
                            errorApi={errorApi}
                        />
                    }
                />

                {/* Detalle de cada producto */}
                <Route
                    path="/products/:id"
                    element={
                        <ProductDetail
                            productos={productos}
                            cargando={cargando}
                            errorApi={errorApi}
                        />
                    }
                />

                {/* Carrito de compras */}
                <Route
                    path="/cart"
                    element={<Cart />}
                />

                {/* Proceso de compra */}
                <Route
                    path="/checkout"
                    element={<Checkout />}
                />

                {/* Confirmación de pago */}
                <Route
                    path="/pago-exitoso"
                    element={<SuccessPay />}
                />

                {/* Inicio de sesión */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                {/* Registro de usuarios */}
                <Route
                    path="/register"
                    element={<Register />}
                />

                {/* Administración de productos */}
                <Route
                    path="/Adminmode"
                    element={
                        <Adminmode
                            productos={productos}
                            setProductos={setProductos}
                        />
                    }
                />

                {/* Otras páginas */}
                <Route
                    path="/Contact"
                    element={<Contact />}
                />

                <Route
                    path="/About"
                    element={<About />}
                />

                {/* Inicio de sesión administrador */}
                <Route
                    path="/admin-login"
                    element={<AdminLogin />}
                />

            </Routes>

            <Footer />
        </>
    );
}

export default App;
