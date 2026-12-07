import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { consumidor, productor, renderConApp } from '../test/utilidades'
import { ESTADO_SOLICITUD, MOTIVO_PRODUCTO_ELIMINADO } from '../utils/reglas'
import NotificacionesSolicitudes from './NotificacionesSolicitudes'

function respuesta(id, estado, extra = {}) {
    return {
        id,
        consumidorId: 'c1',
        estado,
        vistaPorConsumidor: false,
        finca: 'Finca Prueba',
        cantidad: 2,
        unidad: 'kg',
        productoNombre: `Producto ${id}`,
        ...extra
    }
}

describe('NotificacionesSolicitudes', () => {
    it('avisa al consumidor cuando aceptan su solicitud', () => {
        renderConApp(
            <NotificacionesSolicitudes solicitudes={[respuesta('a', ESTADO_SOLICITUD.ACEPTADA)]} onDescartar={() => {}} />,
            { usuario: consumidor }
        )
        expect(screen.getByText('¡Solicitud aceptada!')).toBeInTheDocument()
    })

    it('muestra el motivo del rechazo', () => {
        const rechazada = respuesta('a', ESTADO_SOLICITUD.RECHAZADA, { motivo: MOTIVO_PRODUCTO_ELIMINADO })
        renderConApp(<NotificacionesSolicitudes solicitudes={[rechazada]} onDescartar={() => {}} />, { usuario: consumidor })
        expect(screen.getByText('Solicitud rechazada')).toBeInTheDocument()
        expect(screen.getByText(new RegExp(MOTIVO_PRODUCTO_ELIMINADO))).toBeInTheDocument()
    })

    it('muestra máximo 3 y resume el resto', () => {
        const varias = ['a', 'b', 'c', 'd', 'e'].map(id => respuesta(id, ESTADO_SOLICITUD.ACEPTADA))
        renderConApp(<NotificacionesSolicitudes solicitudes={varias} onDescartar={() => {}} />, { usuario: consumidor })
        expect(screen.getAllByText('¡Solicitud aceptada!')).toHaveLength(3)
        expect(screen.getByText(/y 2 respuestas más/)).toBeInTheDocument()
    })

    it('al cerrar marca la notificación como vista', async () => {
        const onDescartar = vi.fn()
        renderConApp(
            <NotificacionesSolicitudes solicitudes={[respuesta('a', ESTADO_SOLICITUD.ACEPTADA)]} onDescartar={onDescartar} />,
            { usuario: consumidor }
        )
        await userEvent.click(screen.getByRole('button', { name: 'Cerrar notificación' }))
        expect(onDescartar).toHaveBeenCalledWith(['a'])
    })

    it('no aparece para productores ni en "Mis solicitudes"', () => {
        const solicitudes = [respuesta('a', ESTADO_SOLICITUD.ACEPTADA)]

        const { unmount } = renderConApp(
            <NotificacionesSolicitudes solicitudes={solicitudes} onDescartar={() => {}} />,
            { usuario: productor }
        )
        expect(screen.queryByText('¡Solicitud aceptada!')).not.toBeInTheDocument()
        unmount()
        sessionStorage.clear()

        renderConApp(
            <NotificacionesSolicitudes solicitudes={solicitudes} onDescartar={() => {}} />,
            { usuario: consumidor, ruta: '/mis-solicitudes' }
        )
        expect(screen.queryByText('¡Solicitud aceptada!')).not.toBeInTheDocument()
    })
})
