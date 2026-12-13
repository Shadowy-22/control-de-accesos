import type { CSSProperties } from 'react';
import { Alert } from 'antd';
import { ES_DEMO } from '../../shared/lib/demo';

/** Aviso de que los datos son inventados y compartidos. Fuera del modo demo no muestra nada. */
export function AvisoDemo({ style }: { style?: CSSProperties }) {
  if (!ES_DEMO) return null;
  return (
    <Alert
      type="info"
      showIcon
      title="Demo: los datos son inventados y se reinician todas las noches. No cargues datos reales."
      style={style}
    />
  );
}
