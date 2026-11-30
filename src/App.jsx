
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
    const [productos, setProductos] = useState([]);

    // Cargar catálogo de productos
    useEffect(() => {
        const cargarProductos = async () => {
            try {
                const catalogo = await obtenerCatalogoCompleto();
                setProductos(catalogo);
            } catch (error) {
                console.error("Error al cargar productos:", error);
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
                    element={<Home productos={productos} />}
                />

                {/* Catálogo */}
                <Route
                    path="/products"
                    element={<Products productos={productos} />}
                />

                {/* Detalle del producto */}
                <Route
                    path="/products/:id"
                    element={<ProductDetail productos={productos} />}
                />

                {/* Carrito */}
                <Route
                    path="/cart"
                    element={<Cart />}
                />

                {/* Checkout */}
                <Route
                    path="/checkout"
                    element={<Checkout />}
                />

                {/* Confirmación de compra */}
                <Route
                    path="/pago-exitoso"
                    element={<SuccessPay />}
                />

                {/* Autenticación */}
                <Route
                    path="/login"
                    element={<Login />}
                />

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

                <Route
                    path="/admin-login"
                    element={<AdminLogin />}
                />

                {/* Información */}
                <Route
                    path="/contact"
                    element={<Contact />}
                />

                <Route
                    path="/about"
                    element={<About />}
                />
            </Routes>

            <Footer />
        </>
    );
}

export default App;
