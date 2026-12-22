import { Button, Flex, Popover, Typography } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

// Qué es cada documento, para quien no conoce los términos. La clave es el título con el que se muestra: el
// Monotributista puede presentar un seguro de accidentes personales en lugar del de vida
const AYUDA = {
  'Póliza de ART':
    'Comprobante del seguro que cubre los accidentes de trabajo (ART: Aseguradora de Riesgos del Trabajo).',
  'Seguro de Vida': 'Comprobante del seguro que cobra la familia si el trabajador fallece.',
  'Seguro de Accidentes Personales / Vida':
    'Comprobante del seguro que paga ante un accidente personal o un fallecimiento.',
} as const;

export type NombreDocumento = keyof typeof AYUDA;

/** Nombre del documento con un botón de información. Se abre con clic y no al pasar el mouse: así anda en el celular. */
export function TituloDocumento({ nombre }: { nombre: NombreDocumento }) {
  return (
    <Flex align="center" gap={4} style={{ minWidth: 0 }}>
      <Typography.Text strong>{nombre}</Typography.Text>
      <Popover trigger="click" content={<div style={{ maxWidth: 260 }}>{AYUDA[nombre]}</div>}>
        <Button
          type="text"
          size="small"
          icon={<InfoCircleOutlined />}
          aria-label={`Qué es: ${nombre}`}
          style={{ width: 32, height: 32, margin: '-4px 0', flexShrink: 0 }}
        />
      </Popover>
    </Flex>
  );
}
