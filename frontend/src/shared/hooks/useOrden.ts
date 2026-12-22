import type { ParametrosUrl } from './useParametrosUrl';

export type Sentido = 'asc' | 'desc';

export interface CampoOrden {
  /** Nombre del campo en ?sort= del backend */
  campo: string;
  /** key o dataIndex de su columna en la tabla, si no se llama igual */
  columna?: string;
  /** Cómo se llama en el desplegable "Ordenar por" de las tarjetas */
  etiqueta: string;
  tipo?: 'texto' | 'numero' | 'fecha';
}

/**
 * Orden de un listado, guardado en la dirección (?orden=nombre-desc). Lo hace el backend, porque la pantalla solo tiene
 * una página. TablaResponsiva lo muestra según el tamaño: en la tabla se ordena tocando el título de la columna; en
 * las tarjetas, que no tienen títulos, con un desplegable.
 *
 *   const orden = useOrden(url, [{ campo: 'nombre', etiqueta: 'Nombre' }, ...], 'nombre-asc');
 *   useGuardias({ sort: orden.sort, ... });
 *   <TablaResponsiva orden={orden} ... />
 */
export function useOrden(url: ParametrosUrl, campos: CampoOrden[], porDefecto: `${string}-${Sentido}`) {
  const pedido = url.texto('orden');
  // Un valor escrito a mano que no se ofrece se toma como el orden por defecto
  const valido = campos.some(({ campo }) => pedido === `${campo}-asc` || pedido === `${campo}-desc`);
  const valor = valido ? pedido : porDefecto;
  const [campo, sentido] = valor.split('-') as [string, Sentido];

  return {
    campos,
    campo,
    sentido,
    /** Para el backend: "nombre,desc" */
    sort: `${campo},${sentido}`,
    /** Al cambiar el orden vuelve a la página 1 */
    cambiar: (nuevoCampo: string, nuevoSentido: Sentido) => {
      const nuevo = `${nuevoCampo}-${nuevoSentido}`;
      url.cambiar({ orden: nuevo === porDefecto ? null : nuevo, pagina: null });
    },
  };
}

export type Orden = ReturnType<typeof useOrden>;
