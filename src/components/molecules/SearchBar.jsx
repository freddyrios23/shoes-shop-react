
import { useState } from "react";
import { Input } from "../atoms/Input";
import Button from "../atoms/Button";

function SearchBar({ onSearch }) {
    // Estado del texto ingresado
    const [busqueda, setBusqueda] = useState("");

    // Ejecutamos la búsqueda
    const buscar = () => {
        if (onSearch) {
            onSearch(busqueda.trim());
        }
    };

    // Buscamos al presionar Enter
    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            buscar();
        }
    };

    // Limpiamos el buscador
    const limpiarBusqueda = () => {
        setBusqueda("");

        if (onSearch) {
            onSearch("");
        }
    };

    return (
        <div className="d-flex gap-2 my-3">

            {/* Campo de búsqueda */}
            <Input
                placeholder="Buscar por nombre o marca..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={handleKeyDown}
            />

            {/* Botón buscar */}
            <Button onClick={buscar}>
                Buscar
            </Button>

            {/* Botón limpiar */}
            <Button
                variant="secondary"
                onClick={limpiarBusqueda}
            >
                Limpiar
            </Button>

        </div>
    );
}

export default SearchBar;
