import { useCallback, useEffect, useRef, useState } from 'react'
import { guardar, leer } from '../utils/almacenamiento'

// Como useState, pero el valor se conserva en el navegador.
// Devuelve [valor, actualizar, guardadoOk]. guardadoOk es false si la última
// escritura falló (por ejemplo, porque el navegador se quedó sin espacio);
// actualizar() también devuelve true/false.
//
// tipo 'local'  → localStorage: compartido por todas las pestañas. Cuando otra
//                 pestaña lo cambia, esta se actualiza sola (evento "storage"),
//                 así ninguna pestaña guarda encima con datos viejos.
// tipo 'session'→ sessionStorage: propio de cada pestaña (se usa para la sesión,
//                 así se puede tener un productor y un consumidor en dos pestañas).
function useAlmacenamiento(clave, valorInicial, tipo) {
    const almacen = tipo === 'session' ? globalThis.sessionStorage : globalThis.localStorage

    // Se guarda para reutilizarlo si otra pestaña borra el dato
    const inicial = useRef(valorInicial)

    const [valor, setValor] = useState(() => {
        const guardado = leer(clave, undefined, almacen)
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
            const ok = guardar(clave, siguiente, almacen)
            setGuardadoOk(ok)
            return ok // true si quedó guardado
        },
        [clave, almacen]
    )

    // Sincronización entre pestañas (solo localStorage dispara "storage")
    useEffect(() => {
        if (tipo === 'session') return undefined

        const alCambiarEnOtraPestana = (evento) => {
            if (evento.storageArea !== globalThis.localStorage) return
            // key === null → la otra pestaña ejecutó localStorage.clear()
            if (evento.key !== null && evento.key !== clave) return

            const guardado = leer(clave, undefined)
            const siguiente =
                guardado !== undefined
                    ? guardado
                    : typeof inicial.current === 'function'
                        ? inicial.current()
                        : inicial.current
            valorActual.current = siguiente
            setValor(siguiente)
        }

        window.addEventListener('storage', alCambiarEnOtraPestana)
        return () => window.removeEventListener('storage', alCambiarEnOtraPestana)
    }, [clave, tipo])

    return [valor, actualizar, guardadoOk]
}

export function useLocalStorage(clave, valorInicial) {
    return useAlmacenamiento(clave, valorInicial, 'local')
}

export function useSessionStorage(clave, valorInicial) {
    return useAlmacenamiento(clave, valorInicial, 'session')
}
