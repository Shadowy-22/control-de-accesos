import type { ReactNode } from 'react';
import { Button, Card, Flex, Typography } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';

interface Props {
  titulo: ReactNode;
  children: ReactNode;
  /** Vuelve al listado sin guardar: es la flecha al lado del título */
  onVolver: () => void;
  ancho?: number;
}

/**
 * T-07: marco igual para todas las pantallas de alta y edición (Nuevo/Editar Barrio, Operador, Guardia, Trabajador):
 * una tarjeta centrada, con aire arriba, la flecha para volver y el título centrado adentro.
 *
 *   <PaginaFormulario titulo="Nuevo Guardia" onVolver={volver}>
 *     <GuardiaForm ... />
 *   </PaginaFormulario>
 *
 * Los avisos de error o la carga (Skeleton) también van adentro: el usuario siempre ve el título de la pantalla.
 */
export function PaginaFormulario({ titulo, children, onVolver, ancho = 540 }: Props) {
  return (
    <Flex vertical align="center" style={{ width: '100%', padding: '24px 0' }}>
      <Card style={{ width: '100%', maxWidth: ancho, borderRadius: 8 }}>
        {/* La flecha se corre 12 px para quedar en línea con los campos. El margen derecho mide lo que ocupa (28): así el
            título queda centrado en la tarjeta */}
        <Flex align="center" style={{ marginBottom: 24, marginInlineStart: -12, paddingInlineEnd: 28 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={onVolver}
            title="Volver"
            aria-label="Volver"
            style={{ width: 40, height: 40, flexShrink: 0 }}
          />
          <Typography.Title
            level={2}
            // En el celular, más chico: "Nuevo trabajador" entra en un renglón
            style={{ textAlign: 'center', margin: 0, flex: 1, minWidth: 0, fontSize: 'clamp(22px, 6.4vw, 30px)', overflowWrap: 'anywhere' }}
          >
            {titulo}
          </Typography.Title>
        </Flex>
        {children}
      </Card>
    </Flex>
  );
}
