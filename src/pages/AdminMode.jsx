
import { useCallback, useEffect, useState } from "react";
import {
    Alert,
    Button,
    Card,
    Col,
    Container,
    Form,
    Row,
    Spinner
} from "react-bootstrap";

import Text from "../components/atoms/Text";
import api from "../services/api";

// Extraer listas desde respuestas normales o Spring HATEOAS
function extraerLista(data) {
    if (Array.isArray(data)) return data;

    if (!data?._embedded) return [];

    return Object.values(data._embedded).find(Array.isArray) || [];
}

// Normalizar los datos recibidos del backend
function normalizarZapatilla(zapatilla) {
    return {
        id: zapatilla.id,
        nombre: zapatilla.nombre || "",
        precio: zapatilla.precio ?? 0,
        stock: zapatilla.stock ?? 0,
        imagen: zapatilla.imagen || "",
        marcaId: zapatilla.marcaId ?? zapatilla.marca?.id ?? "",
        nombreMarca: zapatilla.nombreMarca || zapatilla.marca?.nombre || ""
    };
}

function AdminMode({ setProductos }) {
    // Productos y marcas
    const [productos, setProductosLocales] = useState([]);
    const [marcas, setMarcas] = useState([]);

    // Estados del formulario de registro
    const [nombre, setNombre] = useState("");
    const [precio, setPrecio] = useState("");
    const [stock, setStock] = useState("");
    const [imagen, setImagen] = useState("");
    const [marcaId, setMarcaId] = useState("");

    // Estados del formulario de edición
    const [idEditar, setIdEditar] = useState(null);
    const [formularioEdicion, setFormularioEdicion] = useState({});

    // Estados de carga y mensajes
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState(null);

    // Cargar zapatillas y marcas desde el backend
    const cargarDatos = useCallback(async () => {
        try {
            const [respuestaZapatillas, respuestaMarcas] =
                await Promise.all([
                    api.get("/api/v1/zapatillas"),
                    api.get("/api/v1/marcas")
                ]);

            const listaZapatillas = extraerLista(
                respuestaZapatillas.data
            ).map(normalizarZapatilla);

            const listaMarcas = extraerLista(respuestaMarcas.data);

            setProductosLocales(listaZapatillas);
            setMarcas(listaMarcas);

            // Actualizar también el catálogo general
            if (setProductos) {
                setProductos(listaZapatillas);
            }

        } catch (error) {
            console.error("Error al cargar datos:", error);

            setMensaje({
                tipo: "danger",
                texto: "No se pudieron cargar los productos y las marcas."
            });
        } finally {
            setCargando(false);
        }
    }, [setProductos]);

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    // Limpiar formulario de registro
    function limpiarFormulario() {
        setNombre("");
        setPrecio("");
        setStock("");
        setImagen("");
        setMarcaId("");
    }

    // Validar los datos antes de enviar
    function validarDatos(datos) {
        if (!datos.nombre?.trim()) {
            return "El nombre de la zapatilla es obligatorio.";
        }

        if (
            datos.precio === "" ||
            !Number.isFinite(Number(datos.precio)) ||
            Number(datos.precio) < 0
        ) {
            return "El precio debe ser mayor o igual a cero.";
        }

        if (
            datos.stock === "" ||
            !Number.isInteger(Number(datos.stock)) ||
            Number(datos.stock) < 0
        ) {
            return "El stock debe ser un número entero mayor o igual a cero.";
        }

        if (!datos.marcaId) {
            return "Debes seleccionar una marca.";
        }

        return null;
    }

    // Construir objeto que recibe Spring Boot
    function crearCuerpo(datos) {
        return {
            nombre: datos.nombre.trim(),
            precio: Number(datos.precio),
            stock: Number(datos.stock),
            imagen: datos.imagen?.trim() || "",
            marca: {
                id: Number(datos.marcaId)
            }
        };
    }

    // Registrar una zapatilla
    async function agregarProducto(evento) {
        evento.preventDefault();

        const errorValidacion = validarDatos({
            nombre,
            precio,
            stock,
            marcaId
        });

        if (errorValidacion) {
            setMensaje({
                tipo: "danger",
                texto: errorValidacion
            });
            return;
        }

        setGuardando(true);
        setMensaje(null);

        try {
            await api.post(
                "/api/v1/zapatillas",
                crearCuerpo({ nombre, precio, stock, imagen, marcaId })
            );

            limpiarFormulario();
            await cargarDatos();

            setMensaje({
                tipo: "success",
                texto: "La zapatilla se registró correctamente."
            });

        } catch (error) {
            console.error("Error al registrar:", error);

            setMensaje({
                tipo: "danger",
                texto: error.response?.data?.message ||
                    "No se pudo registrar la zapatilla."
            });
        } finally {
            setGuardando(false);
        }
    }

    // Seleccionar una zapatilla para editar
    function editarProducto(producto) {
        setIdEditar(producto.id);

        setFormularioEdicion({
            nombre: producto.nombre,
            precio: String(producto.precio),
            stock: String(producto.stock),
            imagen: producto.imagen,
            marcaId: String(producto.marcaId || "")
        });

        setMensaje(null);
    }

    // Actualizar campos del formulario de edición
    function cambiarCampoEdicion(campo, valor) {
        setFormularioEdicion(actual => ({
            ...actual,
            [campo]: valor
        }));
    }

    // Guardar cambios de una zapatilla
    async function guardarEdicion(id) {
        const errorValidacion = validarDatos(formularioEdicion);

        if (errorValidacion) {
            setMensaje({
                tipo: "danger",
                texto: errorValidacion
            });
            return;
        }

        setGuardando(true);
        setMensaje(null);

        try {
            await api.patch(
                `/api/v1/zapatillas/${id}`,
                crearCuerpo(formularioEdicion)
            );

            setIdEditar(null);
            setFormularioEdicion({});

            await cargarDatos();

            setMensaje({
                tipo: "success",
                texto: "Los datos se actualizaron correctamente."
            });

        } catch (error) {
            console.error("Error al actualizar:", error);

            setMensaje({
                tipo: "danger",
                texto: error.response?.data?.message ||
                    "No se pudieron guardar los cambios."
            });
        } finally {
            setGuardando(false);
        }
    }

    // Eliminar una zapatilla
    async function eliminarProducto(id) {
        const confirmar = window.confirm(
            "¿Estás seguro de que deseas eliminar esta zapatilla?"
        );

        if (!confirmar) return;

        try {
            await api.delete(`/api/v1/zapatillas/${id}`);

            if (idEditar === id) {
                setIdEditar(null);
                setFormularioEdicion({});
            }

            await cargarDatos();

            setMensaje({
                tipo: "success",
                texto: "La zapatilla se eliminó correctamente."
            });

        } catch (error) {
            console.error("Error al eliminar:", error);

            setMensaje({
                tipo: "danger",
                texto: error.response?.data?.message ||
                    "No se pudo eliminar la zapatilla."
            });
        }
    }

    return (
        <Container className="my-5">

            <Text variant="h1">
                Administración de zapatillas
            </Text>

            <p>
                Registra y administra los productos disponibles en Shoes Shop.
            </p>

            {mensaje && (
                <Alert
                    variant={mensaje.tipo}
                    dismissible
                    onClose={() => setMensaje(null)}
                >
                    {mensaje.texto}
                </Alert>
            )}

            {/* Formulario para registrar productos */}
            <Card className="p-3 mb-4">
                <Card.Body>
                    <Card.Title>
                        Registrar nueva zapatilla
                    </Card.Title>

                    <Form onSubmit={agregarProducto}>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Nombre</Form.Label>
                                    <Form.Control
                                        value={nombre}
                                        onChange={e => setNombre(e.target.value)}
                                        placeholder="Nombre de la zapatilla"
                                        required
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={3}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Precio</Form.Label>
                                    <Form.Control
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={precio}
                                        onChange={e => setPrecio(e.target.value)}
                                        placeholder="Precio"
                                        required
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={3}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Stock</Form.Label>
                                    <Form.Control
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={stock}
                                        onChange={e => setStock(e.target.value)}
                                        placeholder="Unidades disponibles"
                                        required
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Imagen (URL)</Form.Label>
                                    <Form.Control
                                        value={imagen}
                                        onChange={e => setImagen(e.target.value)}
                                        placeholder="https://..."
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Marca</Form.Label>
                                    <Form.Select
                                        value={marcaId}
                                        onChange={e => setMarcaId(e.target.value)}
                                        required
                                    >
                                        <option value="">
                                            Selecciona una marca
                                        </option>

                                        {marcas.map(marca => (
                                            <option
                                                key={marca.id}
                                                value={marca.id}
                                            >
                                                {marca.nombre}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Button
                            type="submit"
                            variant="success"
                            disabled={guardando || marcas.length === 0}
                        >
                            {guardando ? "Guardando..." : "Registrar zapatilla"}
                        </Button>
                    </Form>
                </Card.Body>
            </Card>

            {/* Listado de zapatillas */}
            <h2 className="mb-3">Zapatillas registradas</h2>

            {cargando ? (
                <div className="text-center my-4">
                    <Spinner animation="border" />
                    <p>Cargando zapatillas...</p>
                </div>
            ) : productos.length === 0 ? (
                <Alert variant="info">
                    No hay zapatillas registradas en la base de datos.
                </Alert>
            ) : (
                <Row>
                    {productos.map(producto => (
                        <Col
                            xs={12}
                            md={6}
                            lg={4}
                            key={producto.id}
                            className="mb-3"
                        >
                            <Card className="h-100 p-2">

                                {producto.imagen && (
                                    <Card.Img
                                        variant="top"
                                        src={producto.imagen}
                                        alt={producto.nombre}
                                        style={{
                                            height: "150px",
                                            objectFit: "contain"
                                        }}
                                    />
                                )}

                                <Card.Body>
                                    {idEditar === producto.id ? (
                                        <>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Nombre</Form.Label>
                                                <Form.Control
                                                    value={formularioEdicion.nombre}
                                                    onChange={e =>
                                                        cambiarCampoEdicion(
                                                            "nombre",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                            </Form.Group>

                                            <Form.Group className="mb-2">
                                                <Form.Label>Precio</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    min="0"
                                                    value={formularioEdicion.precio}
                                                    onChange={e =>
                                                        cambiarCampoEdicion(
                                                            "precio",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                            </Form.Group>

                                            <Form.Group className="mb-2">
                                                <Form.Label>Stock</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    min="0"
                                                    value={formularioEdicion.stock}
                                                    onChange={e =>
                                                        cambiarCampoEdicion(
                                                            "stock",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                            </Form.Group>

                                            <Form.Group className="mb-2">
                                                <Form.Label>Imagen (URL)</Form.Label>
                                                <Form.Control
                                                    value={formularioEdicion.imagen}
                                                    onChange={e =>
                                                        cambiarCampoEdicion(
                                                            "imagen",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                            </Form.Group>

                                            <Form.Group className="mb-3">
                                                <Form.Label>Marca</Form.Label>
                                                <Form.Select
                                                    value={formularioEdicion.marcaId}
                                                    onChange={e =>
                                                        cambiarCampoEdicion(
                                                            "marcaId",
                                                            e.target.value
                                                        )
                                                    }
                                                >
                                                    <option value="">
                                                        Selecciona una marca
                                                    </option>

                                                    {marcas.map(marca => (
                                                        <option
                                                            key={marca.id}
                                                            value={marca.id}
                                                        >
                                                            {marca.nombre}
                                                        </option>
                                                    ))}
                                                </Form.Select>
                                            </Form.Group>

                                            <div className="d-flex gap-2">
                                                <Button
                                                    variant="success"
                                                    onClick={() => guardarEdicion(producto.id)}
                                                    disabled={guardando}
                                                >
                                                    Guardar
                                                </Button>

                                                <Button
                                                    variant="secondary"
                                                    onClick={() => setIdEditar(null)}
                                                    disabled={guardando}
                                                >
                                                    Cancelar
                                                </Button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <Card.Title>
                                                {producto.nombre}
                                            </Card.Title>

                                            <Card.Text>
                                                Precio: ${Number(producto.precio).toLocaleString("es-CL")}
                                            </Card.Text>

                                            <Card.Text>
                                                Stock: {producto.stock} unidades
                                            </Card.Text>

                                            <Card.Text>
                                                Marca: {producto.nombreMarca ||
                                                    marcas.find(m => Number(m.id) === Number(producto.marcaId))?.nombre ||
                                                    "Sin marca"}
                                            </Card.Text>

                                            <div className="d-flex gap-2 flex-wrap">
                                                <Button
                                                    variant="warning"
                                                    onClick={() => editarProducto(producto)}
                                                >
                                                    Editar
                                                </Button>

                                                <Button
                                                    variant="danger"
                                                    onClick={() => eliminarProducto(producto.id)}
                                                >
                                                    Eliminar
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </Container>
    );
}

export default AdminMode;
