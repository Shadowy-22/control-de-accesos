import { Flex, Typography } from 'antd';
import { useCurrentUser } from '../../features/auth/api/useCurrentUser';
import { ROL_LABEL } from '../../shared/types/rol';
import { palette } from '../theme';

const { Text } = Typography;

/**
 * Quién inició sesión: el nombre (o la razón social), el rol y el email. El Administrador no tiene nombre cargado:
 * para él se muestra solo el rol.
 * - encabezado: arriba a la derecha, en tablet y escritorio;
 * - barra: arriba en el celular, solo el nombre y el rol (el resto está en el menú);
 * - menu: dentro del menú del celular, sobre fondo oscuro.
 */
export function Identidad({ en }: { en: 'encabezado' | 'barra' | 'menu' }) {
  const user = useCurrentUser();
  if (!user) return null;
  const rol = user.roles.map((r) => ROL_LABEL[r]).join(' / ');

  if (en === 'barra') {
    return (
      <>
        <Text strong ellipsis style={{ flex: 1, fontSize: 15, color: palette.text }}>
          {user.nombre ?? 'Control de Accesos'}
        </Text>
        <Text style={{ flexShrink: 0, color: palette.textSecondary, fontSize: 13 }}>{rol}</Text>
      </>
    );
  }

  if (en === 'menu') {
    return (
      <Flex vertical gap={2} style={{ padding: '0 16px 16px' }}>
        <Text strong style={{ color: palette.sidebarTextActive }}>{user.nombre ?? rol}</Text>
        {user.nombre && <Text style={{ color: palette.sidebarText, fontSize: 13 }}>{rol}</Text>}
        {user.nombre && (
          <Text style={{ color: palette.sidebarText, fontSize: 13, overflowWrap: 'anywhere' }}>{user.email}</Text>
        )}
      </Flex>
    );
  }

  return (
    <Flex vertical align="flex-end" style={{ minWidth: 0 }}>
      <Text ellipsis style={{ fontWeight: 600, color: palette.text, fontSize: 16, maxWidth: '100%' }}>
        {user.nombre ?? rol}
      </Text>
      {user.nombre && (
        <Text type="secondary" ellipsis style={{ fontSize: 13, maxWidth: '100%' }}>{rol} · {user.email}</Text>
      )}
    </Flex>
  );
}
