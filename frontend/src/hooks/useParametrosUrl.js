import { useSearchParams } from 'react-router-dom'

// Filtros guardados en la URL (?q=fresa&categoria=Frutas) en vez de en un
// estado interno. Así:
// - pulsar "Inicio" o "Productos" (enlaces sin parámetros) limpia la búsqueda,
// - el botón "atrás" del navegador funciona,
// - y una búsqueda se puede compartir copiando la dirección.
export function useParametrosUrl() {
    const [parametros, setParametros] = useSearchParams()

    const obtener = (clave, porDefecto = '') => parametros.get(clave) ?? porDefecto

    // Un valor vacío o igual al de por defecto se quita de la URL para dejarla limpia.
    // replace: no llena el historial con una entrada por cada letra escrita
    const fijar = (clave, valor, porDefecto = '') => {
        setParametros(
            actuales => {
                const nuevos = new URLSearchParams(actuales)
                if (valor === '' || valor === null || valor === porDefecto) {
                    nuevos.delete(clave)
                } else {
                    nuevos.set(clave, valor)
                }
                return nuevos
            },
            { replace: true }
        )
    }

    const limpiar = () => setParametros({}, { replace: true })

    const hayFiltros = [...parametros.keys()].length > 0

    return { obtener, fijar, limpiar, hayFiltros }
}
