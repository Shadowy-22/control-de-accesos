/**
 * Modo demo: la app publicada en internet con cuentas compartidas. Se enciende al compilar, con VITE_DEMO=true (ver
 * .env.example), y va junto con el perfil "demo" del backend, que es el que bloquea de verdad. Acá solo se muestran los
 * accesos directos y los avisos. Sin la variable, la app es la de siempre.
 */
export const ES_DEMO = import.meta.env.VITE_DEMO === 'true';

/** Lugar que las pantallas dejan libre abajo para el botón flotante de la guía (GuiaDemo), en píxeles. */
export const ESPACIO_GUIA = ES_DEMO ? 56 : 0;
