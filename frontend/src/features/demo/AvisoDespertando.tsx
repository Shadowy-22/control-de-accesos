import type { CSSProperties } from 'react';
import { Alert, Spin } from 'antd';
import { useServidorDespierto } from './useServidorDespierto';

/** Explica la espera mientras arranca el servidor. Si ya está despierto, o fuera del modo demo, no muestra nada. */
export function AvisoDespertando({ style }: { style?: CSSProperties }) {
  const { despertando } = useServidorDespierto();
  if (!despertando) return null;
  return (
    <Alert
      type="warning"
      showIcon
      icon={<Spin size="small" />}
      title="El servidor se está despertando: puede tardar un par de minutos. No hace falta recargar la página."
      style={style}
    />
  );
}
