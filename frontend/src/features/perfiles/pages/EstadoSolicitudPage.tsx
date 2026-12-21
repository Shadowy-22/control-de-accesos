import { Button, Flex, Typography } from 'antd';
import { ClockCircleOutlined, EditOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { BotonCambiarPassword } from '../../auth/components/BotonCambiarPassword';
import { BotonCerrarSesion } from '../../auth/components/BotonCerrarSesion';
import { useMiSolicitud } from '../api/perfiles';
import { usePantalla } from '../../../shared/hooks/usePantalla';
import { palette } from '../../../app/theme';
import { PATHS } from '../../../routes/paths';

/**
 * US-08 (RF-22): estado de la solicitud de una cuenta sin rol aprobado, según el wireframe.
 * Pendiente: aviso de espera. Rechazada: alerta con el motivo registrado por el Administrador (RF-33) y el botón
 * para corregir los datos y reenviar la solicitud (US-09).
 */
export function EstadoSolicitudPage() {
  const navigate = useNavigate();
  const { data: perfil } = useMiSolicitud();
  const { esCelular } = usePantalla();
  const rechazada = perfil?.estado === 'RECHAZADO';
  // Todavía no tiene rol: se muestra con cuál se registró y a nombre de quién
  const tipo = perfil && (perfil.tipo === 'EMPRESA' ? 'Empresa' : 'Monotributista');
  const nombre = perfil?.razonSocial ?? [perfil?.nombre, perfil?.apellido].filter(Boolean).join(' ');

  return (
    // Márgenes negativos, iguales al padding del PublicLayout: el encabezado y el pie ocupan todo el ancho de la tarjeta
    <Flex vertical style={{ margin: esCelular ? '-32px -16px' : '-48px -24px' }}>
      <Flex
        vertical
        style={{
          padding: esCelular ? '16px' : '16px 24px',
          background: palette.tableHeader,
          borderBottom: `1px solid ${palette.borderSoft}`,
          borderRadius: '8px 8px 0 0',
        }}
      >
        <Typography.Text strong style={{ fontSize: 16 }}>
          {tipo ? `Solicitud de ${tipo}` : 'Tu solicitud'}
        </Typography.Text>
        {nombre && <Typography.Text type="secondary">{nombre}</Typography.Text>}
      </Flex>

      <Flex
        vertical
        align="center"
        style={{
          margin: esCelular ? '24px 16px' : '32px 24px',
          padding: '40px 24px',
          textAlign: 'center',
          background: palette.background,
          border: `1px solid ${palette.border}`,
          borderRadius: 8,
        }}
      >
        {rechazada ? (
          <>
            <ExclamationCircleOutlined style={{ fontSize: 56, color: palette.error, marginBottom: 20 }} />
            <Typography.Title level={3} style={{ marginBottom: 12 }}>
              Tu solicitud fue rechazada
            </Typography.Title>
            {perfil?.motivoRechazo && (
              <Typography.Paragraph style={{ fontSize: 15, maxWidth: 520, marginBottom: 0 }}>
                <Typography.Text strong>Motivo del rechazo:</Typography.Text> {perfil.motivoRechazo}
              </Typography.Paragraph>
            )}
            {/* US-09 */}
            <Button
              type="primary"
              size="large"
              icon={<EditOutlined />}
              onClick={() => navigate(PATHS.corregirSolicitud)}
              style={{ marginTop: 24 }}
            >
              Corregir y reenviar solicitud
            </Button>
          </>
        ) : (
          <>
            <ClockCircleOutlined style={{ fontSize: 56, color: palette.primary, marginBottom: 20 }} />
            <Typography.Title level={3} style={{ marginBottom: 12 }}>
              Tu solicitud está pendiente de aprobación
            </Typography.Title>
            <Typography.Paragraph type="secondary" style={{ fontSize: 15, maxWidth: 480, marginBottom: 0 }}>
              Podrás utilizar las funcionalidades de tu perfil cuando el Administrador apruebe tu solicitud.
            </Typography.Paragraph>
          </>
        )}
      </Flex>

      {/* "Cambiar contraseña" y "Cerrar sesión" juntos, como en el registro.
          Cambiar la contraseña también sin rol aprobado (RF-22, US-07) */}
      <Flex
        gap={8}
        wrap
        justify="center"
        style={{ padding: '8px 16px', borderTop: `1px solid ${palette.borderSoft}` }}
      >
        <BotonCambiarPassword forma="link" />
        <BotonCerrarSesion conTexto />
      </Flex>
    </Flex>
  );
}
