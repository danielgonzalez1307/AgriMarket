import { useCallback, useRef, useState } from 'react'
import { guardar, leer } from '../utils/almacenamiento'

// Como useState, pero el valor se conserva en localStorage.
// Devuelve [valor, actualizar, guardadoOk]; guardadoOk es false si la
// última escritura falló (por ejemplo, porque el navegador se quedó sin espacio).
export function useLocalStorage(clave, valorInicial) {
    const [valor, setValor] = useState(() => {
        const guardado = leer(clave, undefined)
        if (guardado !== undefined) return guardado
        return typeof valorInicial === 'function' ? valorInicial() : valorInicial
    })
    const [guardadoOk, setGuardadoOk] = useState(true)

    // Copia del valor actual para calcular actualizaciones encadenadas
    // dentro del mismo evento sin esperar al siguiente render
    const valorActual = useRef(valor)

    const actualizar = useCallback(
        (nuevo) => {
            const siguiente =
                typeof nuevo === 'function' ? nuevo(valorActual.current) : nuevo
            valorActual.current = siguiente
            setValor(siguiente)
            setGuardadoOk(guardar(clave, siguiente))
        },
        [clave]
    )

    return [valor, actualizar, guardadoOk]
}
