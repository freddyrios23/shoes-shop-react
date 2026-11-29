import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Checkout from '../../src/pages/Checkout';
import api from '../../src/services/api.js';

describe('Checkout', () => {

    beforeEach(() => {
        localStorage.removeItem('carrito');
        spyOn(window, 'alert');
        spyOn(api, 'get').and.callFake((url) => {
            let data = [];

            if (url.includes('metodo_pago')) {
                data = [{ id: 1, nombre: 'Transferencia' }];
            } else if (url.includes('metodos_envio')) {
                data = [{ id: 1, nombre: 'Despacho' }];
            } else if (url.includes('comunas')) {
                data = [{ id: 1, nombre: 'Santiago' }];
            }

            return Promise.resolve({ data });
        });
    });

    async function renderizarCheckout(productos = []) {
        localStorage.setItem('carrito', JSON.stringify(productos));

        const resultado = render(
            <MemoryRouter initialEntries={['/checkout']}>
                <Routes>
                    <Route
                        path="/checkout"
                        element={<Checkout />}
                    />
                    <Route
                        path="/pago-exitoso"
                        element={<h1>Pago exitoso</h1>}
                    />
                </Routes>
            </MemoryRouter>
        );

        await screen.findByRole('option', { name: 'Santiago' });
        return resultado;
    }

    function completarDatos() {
        fireEvent.change(
            screen.getByPlaceholderText('Ej: 12.345.678-5'),
            { target: { value: '12.345.678-5' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Ingresa tu nombre'),
            { target: { value: 'Freddy' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Ej: +56912345678'),
            { target: { value: '+56912345678' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('ejemplo@correo.com'),
            { target: { value: 'freddy@gmail.com' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Ej: Av. Las Condes 1234'),
            { target: { value: 'Av. Principal 123' } }
        );

        screen.getAllByRole('combobox').forEach((select) => {
            fireEvent.change(select, { target: { value: '1' } });
        });
    }

    function enviarFormulario() {
        const campo = screen.getByPlaceholderText('Ingresa tu nombre');
        const formulario = campo.closest('form');

        if (!formulario) {
            throw new Error('No se encontró el formulario de checkout');
        }

        fireEvent.submit(formulario);
    }

    it('debe mostrar el formulario de checkout', async () => {
        await renderizarCheckout();

        expect(screen.getByPlaceholderText('Ej: 12.345.678-5')).toBeTruthy();
        expect(
            screen.getByPlaceholderText('Ingresa tu nombre')
        ).toBeTruthy();

        expect(screen.getByPlaceholderText('Ej: +56912345678')).toBeTruthy();
        expect(
            screen.getByPlaceholderText('ejemplo@correo.com')
        ).toBeTruthy();

        expect(
            screen.getByPlaceholderText('Ej: Av. Las Condes 1234')
        ).toBeTruthy();
    });

    it('debe calcular el total del carrito', async () => {
        await renderizarCheckout([
            {
                id: 1,
                nombre: 'Zapatillas',
                precio: 50000,
                cantidad: 2
            }
        ]);

        expect(
            screen.getByRole('heading', {
                name: /total a pagar.*100\.000/i
            })
        ).toBeTruthy();
    });

    it('debe mostrar una alerta si faltan campos obligatorios', async () => {
        await renderizarCheckout([{ id: 1, precio: 1000, cantidad: 1 }]);

        enviarFormulario();

        expect(window.alert).toHaveBeenCalledWith(
            'Por favor completa todos los campos obligatorios.'
        );
    });

    it('debe rechazar un correo inválido', async () => {
        await renderizarCheckout([{ id: 1, precio: 1000, cantidad: 1 }]);
        completarDatos();

        fireEvent.change(
            screen.getByPlaceholderText('ejemplo@correo.com'),
            { target: { value: 'freddycorreo' } }
        );

        enviarFormulario();

        expect(window.alert).toHaveBeenCalledWith('Por favor ingresa un correo válido.');
    });

    it('debe rechazar un correo con puntos seguidos', async () => {
        await renderizarCheckout([{ id: 1, precio: 1000, cantidad: 1 }]);
        completarDatos();

        fireEvent.change(
            screen.getByPlaceholderText('ejemplo@correo.com'),
            { target: { value: 'freddy..rios@gmail.com' } }
        );

        enviarFormulario();

        expect(window.alert).toHaveBeenCalledWith('Por favor ingresa un correo válido.');
    });

    it('debe validar los datos, pero aún no registrar la compra', async () => {
        const carrito = [
            {
                id: 1,
                nombre: 'Zapatillas',
                precio: 50000,
                cantidad: 1
            }
        ];

        await renderizarCheckout(carrito);
        completarDatos();
        enviarFormulario();

        expect(window.alert).toHaveBeenCalledWith(
            'Los datos del checkout fueron validados correctamente.'
        );
        expect(JSON.parse(localStorage.getItem('carrito'))).toEqual(carrito);
    });

    it('debe impedir el pago si falta el correo', async () => {
        await renderizarCheckout([{ id: 1, precio: 1000, cantidad: 1 }]);
        completarDatos();

        fireEvent.change(screen.getByPlaceholderText('ejemplo@correo.com'), {
            target: { value: '' }
        });

        enviarFormulario();

        expect(window.alert).toHaveBeenCalledWith(
            'Por favor completa todos los campos obligatorios.'
        );
    });

});
