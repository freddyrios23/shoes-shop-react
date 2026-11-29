
import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";

// Componentes generales
import NavBar from "./components/organims/Navbar";
import Footer from "./components/organims/Footer";

// Páginas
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

// Servicio del catálogo
import { obtenerCatalogoCompleto } from "./services/catalogoService";

function App() {

    // Estado que almacena todos los productos de la tienda.
    const [productos, setProductos] = useState([]);

    // Carga los productos locales y los que vienen del backend.
    useEffect(() => {
        const cargarProductos = async () => {
            const catalogo = await obtenerCatalogoCompleto();
            setProductos(catalogo);
        };

        cargarProductos();
    }, []);

    return (
        <>
            {/* Barra de navegación */}
            <NavBar />

            {/* Rutas de la aplicación */}
            <Routes>

                {/* Página principal */}
                <Route
                    path="/"
                    element={<Home productos={productos} />}
                />

                {/* Catálogo de productos */}
                <Route
                    path="/products"
                    element={<Products productos={productos} />}
                />

                {/* Detalle de un producto */}
                <Route
                    path="/products/:id"
                    element={<ProductDetail productos={productos} />}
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

                {/* Compra realizada */}
                <Route
                    path="/success"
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

                {/* Administración */}
                <Route
                    path="/AdminMode"
                    element={
                        <Adminmode
                            productos={productos}
                            setProductos={setProductos}
                        />
                    }
                />

                {/* Inicio de sesión administrador */}
                <Route
                    path="/admin-login"
                    element={<AdminLogin />}
                />

                {/* Información y contacto */}
                <Route
                    path="/contact"
                    element={<Contact />}
                />

                <Route
                    path="/about"
                    element={<About />}
                />

            </Routes>

            {/* Pie de página */}
            <Footer />
        </>
    );
}

export default App;
