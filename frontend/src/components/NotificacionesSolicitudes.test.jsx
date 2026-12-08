// Pruebas con el patrón AAA (Arrange → Act → Assert)
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { consumidor, productor, renderConApp } from '../test/utilidades'
import { ESTADO_SOLICITUD, MOTIVO_PRODUCTO_ELIMINADO } from '../utils/reglas'
import NotificacionesSolicitudes from './NotificacionesSolicitudes'

// Respuesta del productor que el consumidor c1 aún no ha visto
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

function mostrar(solicitudes, { usuario = consumidor, ruta = '/', onDescartar = () => {} } = {}) {
    return renderConApp(
        <NotificacionesSolicitudes solicitudes={solicitudes} onDescartar={onDescartar} />,
        { usuario, ruta }
    )
}

describe('NotificacionesSolicitudes', () => {
    it('avisa al consumidor cuando aceptan su solicitud', () => {
        // Arrange
        const solicitudes = [respuesta('a', ESTADO_SOLICITUD.ACEPTADA)]

        // Act
        mostrar(solicitudes)

        // Assert
        expect(screen.getByText('¡Solicitud aceptada!')).toBeInTheDocument()
    })

    it('al rechazar muestra el motivo', () => {
        // Arrange
        const solicitudes = [respuesta('a', ESTADO_SOLICITUD.RECHAZADA, { motivo: MOTIVO_PRODUCTO_ELIMINADO })]

        // Act
        mostrar(solicitudes)

        // Assert
        expect(screen.getByText('Solicitud rechazada')).toBeInTheDocument()
        expect(screen.getByText(new RegExp(MOTIVO_PRODUCTO_ELIMINADO))).toBeInTheDocument()
    })

    it('muestra máximo 3 avisos y resume el resto', () => {
        // Arrange
        const solicitudes = ['a', 'b', 'c', 'd', 'e'].map(id => respuesta(id, ESTADO_SOLICITUD.ACEPTADA))

        // Act
        mostrar(solicitudes)

        // Assert
        expect(screen.getAllByText('¡Solicitud aceptada!')).toHaveLength(3)
        expect(screen.getByText(/y 2 respuestas más/)).toBeInTheDocument()
    })

    it('al cerrar un aviso lo marca como visto', async () => {
        // Arrange
        const onDescartar = vi.fn()
        mostrar([respuesta('a', ESTADO_SOLICITUD.ACEPTADA)], { onDescartar })

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Cerrar notificación' }))

        // Assert
        expect(onDescartar).toHaveBeenCalledWith(['a'])
    })

    it('no aparece para productores', () => {
        // Arrange
        const solicitudes = [respuesta('a', ESTADO_SOLICITUD.ACEPTADA)]

        // Act
        mostrar(solicitudes, { usuario: productor })

        // Assert
        expect(screen.queryByText('¡Solicitud aceptada!')).not.toBeInTheDocument()
    })

    it('no aparece dentro de "Mis solicitudes" (allí ya se resaltan)', () => {
        // Arrange
        const solicitudes = [respuesta('a', ESTADO_SOLICITUD.ACEPTADA)]

        // Act
        mostrar(solicitudes, { ruta: '/mis-solicitudes' })

        // Assert
        expect(screen.queryByText('¡Solicitud aceptada!')).not.toBeInTheDocument()
    })

    it('no aparece si no hay respuestas nuevas', () => {
        // Arrange
        const solicitudes = [respuesta('a', ESTADO_SOLICITUD.ACEPTADA, { vistaPorConsumidor: true })]

        // Act
        mostrar(solicitudes)

        // Assert
        expect(screen.queryByRole('region', { name: 'Notificaciones' })).not.toBeInTheDocument()
    })
})
