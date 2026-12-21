import { BotonCerrarSesion } from '../auth/components/BotonCerrarSesion';

/** Modo demo: cómo entrar con otro rol. En el celular, el botón de cerrar sesión está dentro del menú y no se ve. */
export function CambiarDeRol() {
  return (
    <span>
      Para probar otro rol: <BotonCerrarSesion conTexto style={{ padding: 0, height: 'auto', fontSize: 'inherit' }} />
    </span>
  );
}
