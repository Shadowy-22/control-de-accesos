import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { ParametrosUrl } from './useParametrosUrl';

// Espera después de la última tecla antes de buscar: así no se hace un pedido al backend por cada letra
const ESPERA_MS = 300;

/**
 * Buscador de un listado, con el texto guardado en la dirección (?q=). Busca solo, 300 ms después de la última tecla,
 * o al instante con Enter. Se dibuja con <Buscador>.
 *
 *   const buscador = useBuscador(url);
 *   useGuardias({ q: buscador.busqueda, ... });
 *   <Buscador buscador={buscador} etiqueta="Buscar guardia" />
 */
export function useBuscador(url: ParametrosUrl) {
  // Mismo límite que el backend (100): un texto más largo pegado en la dirección se corta
  const busqueda = url.texto('q').slice(0, 100);
  const [texto, setTexto] = useState(busqueda); // lo que se escribe
  const [previa, setPrevia] = useState(busqueda);
  // Si la búsqueda cambia desde afuera (el menú, atrás del navegador, un enlace), el campo la muestra. Si la mandó
  // este mismo campo no se toca: quizás ya se siguió escribiendo y se perdería esa letra.
  const [enviada, setEnviada] = useState(busqueda);
  if (busqueda !== previa) {
    setPrevia(busqueda);
    if (busqueda !== enviada) {
      setEnviada(busqueda);
      setTexto(busqueda);
    }
  }

  const espera = useRef<number | undefined>(undefined);
  // Al salir de la pantalla se cancela la búsqueda pendiente
  useEffect(() => () => window.clearTimeout(espera.current), []);

  const buscar = (valor: string) => {
    const q = valor.trim();
    if (q === busqueda.trim()) return;
    setEnviada(q);
    url.cambiar({ q: q || null, pagina: null });
  };

  return {
    /** El texto que se está buscando (el de la dirección) */
    busqueda,
    /** Corre la espera: la tabla muestra que está buscando, si no quedarían los resultados anteriores sin ningún aviso */
    pendiente: texto.trim() !== busqueda.trim(),
    /** Vacía el campo sin buscar: para "Limpiar filtros", que borra ?q= junto con los demás */
    vaciar: () => {
      window.clearTimeout(espera.current);
      setTexto('');
    },
    campo: {
      value: texto,
      onChange: (e: ChangeEvent<HTMLInputElement>) => {
        const valor = e.target.value;
        setTexto(valor);
        window.clearTimeout(espera.current); // cada tecla reinicia la espera
        espera.current = window.setTimeout(() => buscar(valor), ESPERA_MS);
      },
      onPressEnter: () => {
        window.clearTimeout(espera.current);
        buscar(texto);
      },
    },
  };
}
