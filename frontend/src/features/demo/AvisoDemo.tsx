import type { CSSProperties } from 'react';
import { Alert } from 'antd';
import { ES_DEMO } from '../../shared/lib/demo';
import { CambiarDeRol } from './CambiarDeRol';

const REPOSITORIO = 'https://github.com/Shadowy-22/control-de-accesos';

interface Props {
  // En el login se explica qué está desactivado; en las demás pantallas va la versión corta
  completo?: boolean;
  style?: CSSProperties;
}

/** Aviso de que es una demo, con datos inventados y compartidos. Fuera del modo demo no muestra nada. */
export function AvisoDemo({ completo = false, style }: Props) {
  if (!ES_DEMO) return null;
  if (!completo) {
    return (
      <Alert
        type="info"
        showIcon
        title={<>Demo con datos inventados, que se reinician todas las noches. <CambiarDeRol /></>}
        style={style}
      />
    );
  }
  return (
    <Alert
      type="info"
      title="Esta es una versión de demostración"
      description={
        <>
          Los datos son inventados, los comparten todos los visitantes y se reinician todas las noches. No cargues
          datos reales.
          <div style={{ marginTop: 8 }}>
            El registro, los cambios de contraseña y la carga de archivos están desactivados.
          </div>
          <div style={{ marginTop: 8 }}>
            <a href={REPOSITORIO} target="_blank" rel="noopener noreferrer">Ver el proyecto en GitHub</a>
          </div>
        </>
      }
      // Más angosto que el de Ant Design: en el celular tienen que verse los botones sin bajar
      style={{ padding: '12px 16px', ...style }}
    />
  );
}
