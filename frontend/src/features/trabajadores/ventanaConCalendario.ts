/**
 * Posición de una ventana con CampoVencimiento. Va centrada como todas, salvo en una pantalla baja (notebook, celular
 * chico): ahí sube lo justo para que el calendario entre debajo del campo. Centrada no entraba ni arriba ni abajo y
 * quedaban cortados el mes y el año.
 *
 * @param alto              lo que mide la ventana
 * @param altoConCalendario desde el borde de arriba de la ventana hasta el final del calendario abierto
 */
export function ventanaConCalendario(alto: number, altoConCalendario: number) {
  return {
    centered: false,
    style: { top: `max(16px, min(50dvh - ${alto / 2}px, 100dvh - ${altoConCalendario + 12}px))` },
  };
}
