import { Flex, Typography } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import { Outlet } from 'react-router';
import { Logo } from '../../shared/components/Logo';
import { palette } from '../theme';
import { usePantalla } from '../../shared/hooks/usePantalla';
import { ESPACIO_GUIA } from '../../shared/lib/demo';

// La app no tiene una página de inicio pública: estos textos son la presentación del sistema
const RESUMEN = 'Quién entra a tu barrio privado, con qué documentación y a qué hora, en un solo lugar.';
const PUNTOS = [
  'Las empresas registran a sus trabajadores y su documentación',
  'Cada barrio decide qué empresas pueden entrar',
  'La garita comprueba por DNI quién puede entrar y registra cada ingreso y egreso',
  'Cada barrio ve solo lo suyo',
];

/**
 * Layout de las pantallas sin sesión (wireframes de login, activación de cuenta, registro y
 * recuperar contraseña): fondo gris claro y el contenido en una tarjeta blanca.
 * En las pantallas de acceso (con `presentacion`), la tarjeta suma un panel con el logo, el nombre y qué hace el
 * sistema: en escritorio, a la izquierda; en tablet y celular, arriba y más corto. En el 404 o en la solicitud de
 * perfil no aporta: queda solo el logo, fuera de la tarjeta.
 */
export function PublicLayout({ presentacion = false }: { presentacion?: boolean }) {
  const { esCelular, esEscritorio } = usePantalla();
  const panelAlCostado = presentacion && esEscritorio;

  return (
    <Flex vertical style={{ minHeight: '100vh', background: palette.background, padding: `24px 16px ${24 + ESPACIO_GUIA}px` }}>
      {!presentacion && (
        <Flex align="center" gap={12} style={{ marginBottom: 24 }}>
          <Logo size={40} />
          <Typography.Text strong style={{ fontSize: 18 }}>Control de Accesos</Typography.Text>
        </Flex>
      )}
      {/* Centrada en la pantalla: el padding de abajo compensa el alto de la fila del logo */}
      <Flex justify="center" align="center" style={{ flex: 1, paddingBottom: presentacion ? 0 : 116 }}>
        <Flex
          vertical={!panelAlCostado}
          style={{
            width: '100%',
            maxWidth: panelAlCostado ? 1080 : 720,
            // T-07: sin esto, un contenido ancho estira la tarjeta más allá de la pantalla del celular
            minWidth: 0,
            background: palette.surface,
            border: `1px solid ${palette.borderSoft}`,
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          {presentacion && <PanelPresentacion alCostado={panelAlCostado} esCelular={esCelular} />}
          <div
            style={{
              flex: panelAlCostado ? 1 : undefined,
              width: panelAlCostado ? undefined : '100%',
              boxSizing: 'border-box',
              minWidth: 0,
              // T-07: en el celular, menos margen interno para que el formulario tenga más lugar
              padding: esCelular ? '32px 16px' : '48px 24px',
              alignSelf: 'center',
            }}
          >
            <Outlet />
          </div>
        </Flex>
      </Flex>
    </Flex>
  );
}

/**
 * Panel oscuro, con los colores de la barra lateral: lo primero que se ve al abrir la app. Arriba de la tarjeta va sin
 * los puntos, para que el formulario quede a la vista.
 */
function PanelPresentacion({ alCostado, esCelular }: { alCostado: boolean; esCelular: boolean }) {
  if (!alCostado) {
    return (
      <Flex vertical gap={12} style={{ padding: esCelular ? '20px 16px' : '24px', background: palette.sidebar }}>
        <Flex align="center" gap={12}>
          <Logo size={36} sobreOscuro />
          <Typography.Text strong style={{ fontSize: 18, color: palette.sidebarTextActive }}>
            Control de Accesos
          </Typography.Text>
        </Flex>
        <Typography.Text style={{ color: palette.sidebarText }}>{RESUMEN}</Typography.Text>
      </Flex>
    );
  }
  return (
    <Flex
      vertical
      justify="center"
      gap={28}
      style={{ width: 360, flexShrink: 0, padding: '48px 40px', background: palette.sidebar }}
    >
      <Flex align="center" gap={12}>
        <Logo size={48} sobreOscuro />
        <Typography.Text strong style={{ fontSize: 20, color: palette.sidebarTextActive }}>
          Control de Accesos
        </Typography.Text>
      </Flex>
      <Typography.Paragraph style={{ fontSize: 16, lineHeight: 1.5, color: palette.sidebarText, margin: 0 }}>
        {RESUMEN}
      </Typography.Paragraph>
      <Flex vertical gap={14}>
        {PUNTOS.map((punto) => (
          <Flex key={punto} align="flex-start" gap={10}>
            <CheckCircleOutlined style={{ color: palette.sidebarTextActive, fontSize: 16, marginTop: 3 }} />
            <Typography.Text style={{ color: palette.sidebarText, fontSize: 14 }}>{punto}</Typography.Text>
          </Flex>
        ))}
      </Flex>
    </Flex>
  );
}
