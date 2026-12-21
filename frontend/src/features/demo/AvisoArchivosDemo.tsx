import type { CSSProperties } from 'react';
import { Alert } from 'antd';
import { ES_DEMO } from '../../shared/lib/demo';

interface Props {
  // Qué más no va a poder hacer en esa pantalla por no poder subir archivos
  consecuencia?: string;
  style?: CSSProperties;
}

/** Avisa antes de elegir un archivo: en la demo el backend los rechaza. Fuera del modo demo no muestra nada. */
export function AvisoArchivosDemo({ consecuencia, style }: Props) {
  if (!ES_DEMO) return null;
  return <Alert type="info" showIcon title={['En la demo no se pueden subir archivos.', consecuencia].filter(Boolean).join(' ')} style={style} />;
}
