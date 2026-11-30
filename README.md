# 👟 Shoes Shop – Frontend

Aplicación web de una tienda de calzado desarrollada con **React**, que permite visualizar productos, consultar sus detalles, gestionar un carrito de compras y realizar compras mediante la conexión con un backend desarrollado en Spring Boot.

## 📌 Descripción del proyecto

Shoes Shop es una aplicación de comercio electrónico orientada a la venta de zapatillas. Su objetivo es entregar una experiencia de compra sencilla e intuitiva, permitiendo a los usuarios explorar el catálogo, registrarse, iniciar sesión y realizar pedidos.

El frontend se comunica con una API REST para obtener información de productos, gestionar la autenticación y procesar las compras.

## 🚀 Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| React | Desarrollo de interfaces |
| JavaScript | Lógica de la aplicación |
| Vite | Herramienta de desarrollo y compilación |
| React Router DOM | Navegación entre páginas |
| React Bootstrap | Componentes y diseño visual |
| Bootstrap | Estilos y diseño responsive |
| Axios | Comunicación con la API REST |
| Git y GitHub | Control de versiones y trabajo colaborativo |

## ✨ Funcionalidades principales

### Catálogo de productos
- Visualización de zapatillas.
- Consulta de información de productos.
- Visualización del detalle de cada producto.
- Búsqueda y navegación por el catálogo.

### Usuarios y autenticación
- Registro de usuarios.
- Inicio de sesión.
- Autenticación mediante JWT.
- Gestión del token de autenticación.
- Cierre de sesión.

### Carrito de compras
- Agregar productos al carrito.
- Modificar cantidades.
- Eliminar productos.
- Visualizar el total de la compra.

### Proceso de compra
- Formulario de checkout.
- Selección de comuna.
- Selección de método de pago.
- Selección de método de envío.
- Envío de la compra al backend.
- Visualización de la confirmación y los detalles de la boleta.

### Administración
- Acceso al módulo de administración.
- Gestión de productos del catálogo.

## 🛠️ Instalación y ejecución

### Requisitos previos

- Node.js instalado.
- npm.
- Git.
- Backend de Shoes Shop disponible.

### 1. Clonar el repositorio

```bash
git clone https://github.com/freddyrios23/shoes-shop-react.git
```

### 2. Entrar al proyecto

```bash
cd shoes-shop-react
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
VITE_API_BASE_URL=http://localhost:8080
```

La URL debe apuntar a la dirección donde se encuentra ejecutándose el backend.

Para utilizar el backend desplegado, configurar la URL correspondiente:

```env
VITE_API_BASE_URL=https://shoes-shop-backend-q15g.onrender.com
```

No subir archivos `.env` con información privada al repositorio.

### 5. Ejecutar el proyecto

```bash
npm run dev
```

Vite mostrará la dirección local para acceder a la aplicación, normalmente:

```text
http://localhost:5173
```

### 6. Compilar para producción

```bash
npm run build
```

## 📂 Estructura del proyecto

```text
shoes-shop-react/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── atoms/
│   │   ├── molecules/
│   │   └── organims/
│   │
│   ├── pages/
│   │
│   ├── services/
│   │
│   ├── styles/
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── tests/
│
├── .env
├── .gitignore
├── index.html
├── package.json
└── README.md
```

### Organización de componentes

El proyecto utiliza una organización basada en Atomic Design:

- **Atoms:** componentes básicos reutilizables, como botones, textos, imágenes e inputs.
- **Molecules:** agrupaciones de componentes, como formularios, tarjetas y barras de búsqueda.
- **Organisms:** componentes más completos, como la barra de navegación, el footer y las listas de productos.

### Servicios

La carpeta `services` contiene los módulos encargados de comunicarse con el backend mediante Axios.

## 🔗 Backend

El frontend se conecta con el siguiente proyecto:

**Shoes Shop Backend**

- Repositorio: https://github.com/freddyrios23/Shoes_shop_backend
- API desplegada: https://shoes-shop-backend-q15g.onrender.com
- Documentación Swagger: https://shoes-shop-backend-q15g.onrender.com/swagger-ui/index.html

## 👨‍💻 Equipo de desarrollo

Proyecto académico desarrollado colaborativamente por estudiantes de Analista Programador de Duoc UC.

## 📄 Estado del proyecto

Proyecto académico correspondiente a la evaluación EP3, con integración frontend y backend mediante una API REST.
