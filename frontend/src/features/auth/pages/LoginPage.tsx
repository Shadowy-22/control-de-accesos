import { useEffect, useState } from 'react';
import { Alert, Button, Flex, Form, Input, Typography } from 'antd';
import { Link, useLocation, useNavigate } from 'react-router';
import { useLogin } from '../api/session';
import { getErrorMessage } from '../../../shared/lib/apiError';
import { authToken } from '../../../shared/lib/authToken';
import { httpClient } from '../../../shared/lib/httpClient';
import type { ApiSchema } from '../../../shared/api/types';
import { PATHS } from '../../../routes/paths';
import { pantallaInicial } from '../../../routes/pantallaInicial';
import { toCurrentUser } from '../api/useCurrentUser';
import { useQueryClient } from '@tanstack/react-query';
import { MI_SOLICITUD_KEY } from '../../perfiles/api/perfiles';
import type { CuentaCreadaState } from './ActivacionPage';
import type { PasswordRestablecidaState } from './RestablecerPasswordPage';
import { recortarEmail } from '../../../shared/lib/email';
import { ES_DEMO } from '../../../shared/lib/demo';
import { AccesosDemo } from '../../demo/AccesosDemo';

/**
 * US-04: inicio de sesión (wireframe "Bienvenido"). Una sola pantalla para escritorio y celular: el formulario
 * tiene un ancho máximo y ocupa todo el ancho en pantallas chicas (Guardia en la garita, RNF-05).
 */
export function LoginPage() {
  const navigate = useNavigate();
  const login = useLogin();
  const queryClient = useQueryClient();
  // Se lee al entrar y se olvida: si recarga el login, el aviso ya no aparece
  const [avisoSesion] = useState(authToken.avisoLogin);
  useEffect(() => authToken.olvidarAvisoLogin(), []);
  const [formularioAbierto, setFormularioAbierto] = useState(!ES_DEMO);
  const estado = useLocation().state as (CuentaCreadaState & PasswordRestablecidaState) | null;
  const cuentaCreada = estado?.cuentaCreada;
  const passwordRestablecida = estado?.passwordRestablecida;

  const onFinish = (values: ApiSchema<'LoginRequest'>) =>
    login.mutate(values, {
      onSuccess: async (data) => {
        const user = toCurrentUser(data);
        // Sin rol todavía (Empresa o Monotributista sin aprobar): si ya mandó la solicitud va a ver su estado, si no
        // (o si la consulta falla) va a solicitar el perfil. Por eso se consulta antes de navegar.
        if (user.roles.length === 0) {
          try {
            const perfilRes = await httpClient.get<ApiSchema<'PerfilResponse'>>('/perfil/mi-solicitud');
            queryClient.setQueryData(MI_SOLICITUD_KEY, perfilRes.data);
            navigate(pantallaInicial(user.roles, perfilRes.data), { replace: true });
          } catch {
            queryClient.setQueryData(MI_SOLICITUD_KEY, null);
            navigate(pantallaInicial(user.roles, null), { replace: true });
          }
        } else {
          navigate(pantallaInicial(user.roles), { replace: true });
        }
      },
    });

  return (
    <Flex vertical style={{ width: '100%', maxWidth: 360, margin: '0 auto' }}>
      <Typography.Title level={2} style={{ marginTop: 0, marginBottom: 32 }}>
        Bienvenido
      </Typography.Title>

      {/* El backend cortó la sesión: vencida, alterada o cerrada en otro dispositivo ("Tu sesión expiró"), o la
          cuenta dejó de poder operar con la sesión abierta (suspendida, deshabilitada...) */}
      {avisoSesion && login.isIdle && (
        <Alert type="warning" showIcon title={avisoSesion} style={{ marginBottom: 24 }} />
      )}

      {/* Recién activó la cuenta del Administrador (US-01): el email ya queda cargado */}
      {cuentaCreada && login.isIdle && (
        <Alert type="success" showIcon title="Cuenta creada. Iniciá sesión." style={{ marginBottom: 24 }} />
      )}

      {/* Recién eligió una contraseña nueva con el enlace del correo (US-06 CA-3) */}
      {passwordRestablecida && login.isIdle && (
        <Alert
          type="success"
          showIcon
          title="Contraseña actualizada. Iniciá sesión con tu nueva contraseña."
          style={{ marginBottom: 24 }}
        />
      )}

      {/* Credenciales incorrectas (401) o cuenta que no puede operar (403): el mensaje viene del backend */}
      {login.isError && (
        <Alert type="error" showIcon title={getErrorMessage(login.error)} style={{ marginBottom: 24 }} />
      )}

      {ES_DEMO && (
        <AccesosDemo
          onEntrar={onFinish}
          entrandoCon={login.isPending ? login.variables.email : undefined}
          formularioAbierto={formularioAbierto}
          onAbrirFormulario={() => setFormularioAbierto(true)}
        />
      )}

      {formularioAbierto && (
        <Form
          layout="vertical"
          size="large"
          initialValues={{ email: cuentaCreada }}
          // Sin "*": en un login es obvio que los dos campos son obligatorios
          requiredMark={false}
          onFinish={onFinish}
          onValuesChange={() => login.isError && login.reset()}
        >
          <Form.Item
            label="Email"
            name="email"
            normalize={recortarEmail}
            rules={[
              { required: true, message: 'El email es obligatorio' },
              { type: 'email', message: 'Ingresá un email válido' },
            ]}
          >
            {/* En la demo el formulario se abre con un botón: el cursor ya queda en el email, y la pantalla baja hasta
                que se ve también "Ingresar" */}
            <Input
              autoFocus={ES_DEMO}
              placeholder="Ingresá tu email"
              autoComplete="username"
              inputMode="email"
              maxLength={255}
              style={ES_DEMO ? { scrollMarginBottom: 280 } : undefined}
            />
          </Form.Item>

          <Form.Item
            label="Contraseña"
            name="password"
            rules={[{ required: true, message: 'La contraseña es obligatoria' }]}
            style={{ marginBottom: ES_DEMO ? 24 : 8 }}
          >
            <Input.Password placeholder="Ingresá tu contraseña" autoComplete="current-password" maxLength={72} />
          </Form.Item>

          {!ES_DEMO && (
            <Flex justify="flex-end" style={{ marginBottom: 24 }}>
              <Link to={PATHS.recuperarPassword}>¿Olvidaste tu contraseña?</Link>
            </Flex>
          )}

          <Button type="primary" htmlType="submit" block loading={login.isPending}>
            Ingresar
          </Button>
        </Form>
      )}

      {/* Solo Empresas y Monotributistas se registran solos (RF-08); Operadores y Guardias los crea otro */}
      {!ES_DEMO && (
        <Flex vertical align="center" gap={4} style={{ marginTop: 16 }}>
          <Typography.Text type="secondary">¿No tenés cuenta?</Typography.Text>
          <Link to={PATHS.registro}>Registrate como empresa o monotributista</Link>
        </Flex>
      )}
    </Flex>
  );
}
