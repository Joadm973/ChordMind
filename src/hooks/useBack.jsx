import { createContext, useContext, useEffect, useRef } from 'react'

// Le bouton « Retour » de l'en-tête appartient à l'application ; chaque section
// (Apprendre, S'entraîner) lui indique où ramener quand elle affiche une sous-page.
export const BackContext = createContext(() => () => {})

/**
 * Déclare l'action « Retour » de la page affichée.
 * `handler` vaut null à la racine d'une section : le bouton disparaît alors.
 */
export function useBack(handler, title, focus = false) {
  const register = useContext(BackContext)
  const latest = useRef(handler)
  latest.current = handler
  const active = Boolean(handler)

  useEffect(() => {
    if (!active) return
    return register(() => latest.current?.(), title, focus)
  }, [active, register, title, focus])
}
