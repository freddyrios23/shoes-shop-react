import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
import Text from '../components/atoms/Text';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

// Spring HATEOAS entrega las listas dentro de _embedded.
function extraerLista(data) {
    if (Array.isArray(data)) return data;
    if (!data?._embedded) return [];
    return Object.values(data._embedded).find(Array.isArray) || [];
}

function normalizarZapatilla(zapatilla) {
    return {
        id: zapatilla.id,
        nombre: zapatilla.nombre || '',
        precio: zapatilla.precio ?? 0,
        stock: zapatilla.stock ?? 0,
        imagen: zapatilla.imagen || '',
        marcaId: zapatilla.marcaId ?? '',
        nombreMarca: zapatilla.nombreMarca || ''
    };
}

async function solicitar(url, opciones = {}) {
    const respuesta = await fetch(`${API_URL}${url}`, {
        ...opciones,
        headers: {
            Accept: 'application/hal+json, application/json',
            ...(opciones.body ? { 'Content-Type': 'application/json' } : {}),
            ...opciones.headers
        }
    });

    if (!respuesta.ok) {
        if (respuesta.status === 404) throw new Error('No se encontró la zapatilla solicitada.');
        if (respuesta.status === 400) throw new Error('Los datos enviados no son válidos. Revisa el precio, stock y marca.');
        if (respuesta.status === 409) throw new Error('No se pudo eliminar la zapatilla porque está relacionada con otros registros.');
        throw new Error(`Ocurrió un error en el servidor (${respuesta.status}).`);
    }

    if (respuesta.status === 204) return null;
    return respuesta.json();
}

function AdminMode({ setProductos }) {
    const [productos, setProductosLocales] = useState([]);
    const [marcas, setMarcas] = useState([]);
    const [nombre, setNombre] = useState('');
    const [precio, setPrecio] = useState('');
    const [stock, setStock] = useState('');
    const [imagen, setImagen] = useState('');
    const [marcaId, setMarcaId] = useState('');
    const [idEditar, setIdEditar] = useState(null);
    const [formularioEdicion, setFormularioEdicion] = useState({});
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState(null);

    const cargarDatos = useCallback(async () => {
        try {
            const [respuestaZapatillas, respuestaMarcas] = await Promise.all([
                solicitar('/api/v1/zapatillas'),
                solicitar('/api/v1/marcas')
            ]);

            const listaZapatillas = extraerLista(respuestaZapatillas).map(normalizarZapatilla);
            const listaMarcas = extraerLista(respuestaMarcas);

            setProductosLocales(listaZapatillas);
            setMarcas(listaMarcas);
            if (setProductos) setProductos(listaZapatillas);
        } catch (error) {
            setMensaje({ tipo: 'danger', texto: `No se pudieron cargar los datos. ${error.message} Comprueba que el backend esté iniciado y que VITE_API_URL esté configurada.` });
        } finally {
            setCargando(false);
        }
    }, [setProductos]);

    useEffect(() => {
        Promise.resolve().then(cargarDatos);
    }, [cargarDatos]);

    function limpiarFormulario() {
        setNombre('');
        setPrecio('');
        setStock('');
        setImagen('');
        setMarcaId('');
    }

    function validarDatos(datos) {
        if (!datos.nombre?.trim()) return 'El nombre de la zapatilla es obligatorio.';
        if (datos.precio === '' || !Number.isFinite(Number(datos.precio)) || Number(datos.precio) < 0) {
            return 'El precio debe ser un número mayor o igual a cero.';
        }
        if (datos.stock === '' || !Number.isInteger(Number(datos.stock)) || Number(datos.stock) < 0) {
            return 'El stock debe ser un número entero mayor o igual a cero.';
        }
        if (!datos.marcaId) return 'Debes seleccionar una marca.';
        return null;
    }

    function crearCuerpo(datos) {
        return {
            nombre: datos.nombre.trim(),
            precio: Number(datos.precio),
            stock: Number(datos.stock),
            imagen: datos.imagen.trim(),
            marca: { id: Number(datos.marcaId) }
        };
    }

    async function agregarProducto(evento) {
        evento.preventDefault();
        const errorValidacion = validarDatos({ nombre, precio, stock, marcaId });
        if (errorValidacion) {
            setMensaje({ tipo: 'danger', texto: errorValidacion });
            return;
        }

        setGuardando(true);
        setMensaje(null);
        try {
            await solicitar('/api/v1/zapatillas', {
                method: 'POST',
                body: JSON.stringify(crearCuerpo({ nombre, precio, stock, imagen, marcaId }))
            });
            limpiarFormulario();
            await cargarDatos();
            setMensaje({ tipo: 'success', texto: 'La zapatilla se registró correctamente.' });
        } catch (error) {
            setMensaje({ tipo: 'danger', texto: `No se pudo registrar la zapatilla. ${error.message}` });
        } finally {
            setGuardando(false);
        }
    }

    function editarProducto(producto) {
        setIdEditar(producto.id);
        setFormularioEdicion({
            nombre: producto.nombre,
            precio: String(producto.precio),
            stock: String(producto.stock),
            imagen: producto.imagen,
            marcaId: String(producto.marcaId || '')
        });
        setMensaje(null);
    }

    function cambiarCampoEdicion(campo, valor) {
        setFormularioEdicion(actual => ({ ...actual, [campo]: valor }));
    }

    async function guardarEdicion(id) {
        const errorValidacion = validarDatos(formularioEdicion);
        if (errorValidacion) {
            setMensaje({ tipo: 'danger', texto: errorValidacion });
            return;
        }

        setGuardando(true);
        setMensaje(null);
        try {
            await solicitar(`/api/v1/zapatillas/${id}`, {
                method: 'PATCH',
                body: JSON.stringify(crearCuerpo(formularioEdicion))
            });
            setIdEditar(null);
            setFormularioEdicion({});
            await cargarDatos();
            setMensaje({ tipo: 'success', texto: 'Los datos de la zapatilla se actualizaron correctamente.' });
        } catch (error) {
            setMensaje({ tipo: 'danger', texto: `No se pudieron guardar los cambios. ${error.message}` });
        } finally {
            setGuardando(false);
        }
    }

    async function eliminarProducto(id) {
        if (!window.confirm('¿Estás seguro de que deseas eliminar esta zapatilla?')) return;

        setMensaje(null);
        try {
            await solicitar(`/api/v1/zapatillas/${id}`, { method: 'DELETE' });
            if (idEditar === id) setIdEditar(null);
            await cargarDatos();
            setMensaje({ tipo: 'success', texto: 'La zapatilla se eliminó correctamente.' });
        } catch (error) {
            setMensaje({ tipo: 'danger', texto: `No se pudo eliminar la zapatilla. ${error.message}` });
        }
    }

    return (
        <Container className="my-5">
            <Text variant="h1">Administración de zapatillas</Text>
            <p>Registra y administra los productos disponibles en Shoes Shop.</p>

            {mensaje && (
                <Alert variant={mensaje.tipo} dismissible onClose={() => setMensaje(null)}>
                    {mensaje.texto}
                </Alert>
            )}

            <Card className="p-3 mb-4">
                <Card.Body>
                    <Card.Title>Registrar nueva zapatilla</Card.Title>
                    <Form onSubmit={agregarProducto}>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Nombre</Form.Label>
                                    <Form.Control value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre de la zapatilla" required />
                                </Form.Group>
                            </Col>
                            <Col md={3}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Precio</Form.Label>
                                    <Form.Control type="number" min="0" step="1" value={precio} onChange={e => setPrecio(e.target.value)} placeholder="Precio" required />
                                </Form.Group>
                            </Col>
                            <Col md={3}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Stock general</Form.Label>
                                    <Form.Control type="number" min="0" step="1" value={stock} onChange={e => setStock(e.target.value)} placeholder="Unidades disponibles" required />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Imagen (URL)</Form.Label>
                                    <Form.Control value={imagen} onChange={e => setImagen(e.target.value)} placeholder="https://..." />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Marca</Form.Label>
                                    <Form.Select value={marcaId} onChange={e => setMarcaId(e.target.value)} required>
                                        <option value="">Selecciona una marca</option>
                                        {marcas.map(marca => <option key={marca.id} value={marca.id}>{marca.nombre}</option>)}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Button type="submit" variant="success" disabled={guardando || marcas.length === 0}>
                            {guardando ? 'Guardando...' : 'Registrar zapatilla'}
                        </Button>
                        {marcas.length === 0 && !cargando && <p className="text-danger mt-2 mb-0">No hay marcas disponibles. Debes registrar una marca en el sistema antes de agregar zapatillas.</p>}
                    </Form>
                </Card.Body>
            </Card>

            <h2 className="mb-3">Zapatillas registradas</h2>
            {cargando ? (
                <div className="text-center my-4"><Spinner animation="border" /><p>Cargando zapatillas...</p></div>
            ) : productos.length === 0 ? (
                <Alert variant="info">No hay zapatillas registradas en la base de datos.</Alert>
            ) : (
                <Row>
                    {productos.map(producto => (
                        <Col xs={12} md={6} lg={4} key={producto.id} className="mb-3">
                            <Card className="h-100 p-2">
                                {producto.imagen && <Card.Img variant="top" src={producto.imagen} alt={producto.nombre} style={{ height: '150px', objectFit: 'contain' }} />}
                                <Card.Body>
                                    {idEditar === producto.id ? (
                                        <>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Nombre</Form.Label>
                                                <Form.Control value={formularioEdicion.nombre} onChange={e => cambiarCampoEdicion('nombre', e.target.value)} />
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Precio</Form.Label>
                                                <Form.Control type="number" min="0" step="1" value={formularioEdicion.precio} onChange={e => cambiarCampoEdicion('precio', e.target.value)} />
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Stock general</Form.Label>
                                                <Form.Control type="number" min="0" step="1" value={formularioEdicion.stock} onChange={e => cambiarCampoEdicion('stock', e.target.value)} />
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Imagen (URL)</Form.Label>
                                                <Form.Control value={formularioEdicion.imagen} onChange={e => cambiarCampoEdicion('imagen', e.target.value)} />
                                            </Form.Group>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Marca</Form.Label>
                                                <Form.Select value={formularioEdicion.marcaId} onChange={e => cambiarCampoEdicion('marcaId', e.target.value)}>
                                                    <option value="">Selecciona una marca</option>
                                                    {marcas.map(marca => <option key={marca.id} value={marca.id}>{marca.nombre}</option>)}
                                                </Form.Select>
                                            </Form.Group>
                                            <div className="d-flex gap-2">
                                                <Button variant="success" onClick={() => guardarEdicion(producto.id)} disabled={guardando}>Guardar</Button>
                                                <Button variant="secondary" onClick={() => setIdEditar(null)} disabled={guardando}>Cancelar</Button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <Card.Title>{producto.nombre}</Card.Title>
                                            <Card.Text className="mb-1">Precio: ${Number(producto.precio).toLocaleString('es-CL')}</Card.Text>
                                            <Card.Text className="mb-1">Stock: {producto.stock} unidades</Card.Text>
                                            <Card.Text>Marca: {producto.nombreMarca || marcas.find(m => m.id === producto.marcaId)?.nombre || 'Sin marca'}</Card.Text>
                                            <div className="d-flex gap-2 flex-wrap">
                                                <Button variant="warning" onClick={() => editarProducto(producto)}>Editar</Button>
                                                <Button variant="danger" onClick={() => eliminarProducto(producto.id)}>Eliminar</Button>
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