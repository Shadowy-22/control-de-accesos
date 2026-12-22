import { App as AntdApp, Typography } from 'antd';
import { BOTON_CUENTA_CREADA } from './AccesosDemo';
import { ES_DEMO } from '../../shared/lib/demo';

interface CuentaCreada {
  // "Guardia creado"
  titulo: string;
  // Lo que cambió además de crear la cuenta: "Barrio X quedó Activo."
  detalle?: string;
  email: string;
  // Va a continuación del detalle, solo si con la cuenta recién creada todavía no se puede entrar: qué falta
  falta?: string;
}

/**
 * Avisa que se creó un Operador o un Guardia. En la app de siempre es el mensaje breve de cualquier alta. En la demo es
 * una ventana que queda hasta cerrarla y explica cómo entrar con esa cuenta: el login muestra primero los cuatro roles,
 * y quien prueba el sistema crea la cuenta justamente para usarla.
 */
export function useAvisoCuentaCreada() {
  const { message, modal } = AntdApp.useApp();
  return ({ titulo, detalle, email, falta }: CuentaCreada) => {
    if (!ES_DEMO) {
      message.success(detalle ? `${titulo}. ${detalle}` : `${titulo}.`);
      return;
    }
    modal.success({
      title: titulo,
      okText: 'Entendido',
      content: (
        <>
          {detalle && <Typography.Paragraph>{detalle} {falta}</Typography.Paragraph>}
          <Typography.Paragraph style={{ marginBottom: 0 }}>
            Para entrar con esta cuenta, cerrá sesión y tocá <b>«{BOTON_CUENTA_CREADA}»</b>. Usá{' '}
            <b style={{ overflowWrap: 'anywhere' }}>{email}</b> y la contraseña que le pusiste.
          </Typography.Paragraph>
        </>
      ),
    });
  };
}
