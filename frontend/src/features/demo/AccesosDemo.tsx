import { Button, Divider, Flex, Typography } from 'antd';
import { AvisoDemo } from './AvisoDemo';
import { AvisoDespertando } from './AvisoDespertando';
import { useServidorDespierto } from './useServidorDespierto';
import { palette } from '../../app/theme';
import type { ApiSchema } from '../../shared/api/types';

type LoginRequest = ApiSchema<'LoginRequest'>;

// Cuentas de los datos de prueba, en el mismo orden que la guía. Se muestra de quién es cada una, para que se entienda que
// son cuentas ya armadas y no que se está eligiendo un rol propio. La contraseña ya es pública: está en el seed.
const PASSWORD = 'Prueba123';
const CUENTAS = [
  {
    rol: 'Administrador',
    cuenta: 'Toda la plataforma',
    email: 'admin@seed.test',
    hace: 'Crear barrios, asignarles operadores y aprobar empresas',
  },
  {
    rol: 'Operador',
    cuenta: 'Barrio Los Álamos',
    email: 'operador@seed.test',
    hace: 'Elegir qué empresas entran a tu barrio, manejar los guardias y ver el historial',
  },
  {
    rol: 'Guardia',
    cuenta: 'Barrio Los Álamos',
    email: 'guardia@seed.test',
    hace: 'Buscar a una persona por DNI, ver si puede entrar y registrar su ingreso o egreso',
  },
  {
    rol: 'Empresa',
    cuenta: 'Mantenimiento Integral S.R.L.',
    email: 'empresa.demo@seed.test',
    hace: 'Registrar trabajadores y ver su documentación y sus accesos',
  },
];

// Lo nombran también la guía y el aviso que aparece al crear un Operador o un Guardia
export const BOTON_CUENTA_CREADA = 'Entrar con esa cuenta';

interface Props {
  onEntrar: (credenciales: LoginRequest) => void;
  // Email con el que se está entrando, o undefined si no hay un ingreso en curso
  entrandoCon?: string;
  // El formulario de siempre arranca cerrado: la mayoría entra con los botones
  formularioAbierto: boolean;
  onAbrirFormulario: () => void;
}

/** Modo demo: entrar con un clic como cada rol, sin escribir la contraseña. Usa el mismo login que el formulario. */
export function AccesosDemo({ onEntrar, entrandoCon, formularioAbierto, onAbrirFormulario }: Props) {
  const { despierto } = useServidorDespierto();
  return (
    <>
      <AvisoDemo completo style={{ marginBottom: 20 }} />
      <AvisoDespertando style={{ marginBottom: 20 }} />
      <Typography.Text strong>Entrá con una cuenta de prueba</Typography.Text>
      <Typography.Text type="secondary" style={{ marginBottom: 12 }}>
        Hay una por rol, y podés cambiar cuando quieras.
      </Typography.Text>
      <Flex vertical gap={10}>
        {CUENTAS.map(({ rol, cuenta, email, hace }) => (
          <Button
            key={email}
            block
            loading={entrandoCon === email}
            disabled={!despierto || (entrandoCon !== undefined && entrandoCon !== email)}
            onClick={() => onEntrar({ email, password: PASSWORD })}
            style={{ height: 'auto', padding: '10px 14px', justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal' }}
          >
            <Flex vertical gap={4}>
              <span style={{ fontSize: 13, color: palette.textSecondary }}>
                <b style={{ fontSize: 15, fontWeight: 600, color: palette.primary }}>{rol}</b> · {cuenta}
              </span>
              <span style={{ fontSize: 13, color: palette.textSecondary }}>{hace}</span>
            </Flex>
          </Button>
        ))}
      </Flex>
      <Divider style={{ margin: '24px 0 16px' }} />
      <Typography.Text strong style={{ marginBottom: 12 }}>¿Creaste una cuenta en la demo?</Typography.Text>
      {formularioAbierto ? (
        <Typography.Text type="secondary" style={{ marginBottom: 16 }}>
          Entrá con el email y la contraseña que le pusiste. Las cuentas que terminan en <strong>@seed.test</strong> usan
          la contraseña <strong>{PASSWORD}</strong>.
        </Typography.Text>
      ) : (
        <Button
          block
          disabled={!despierto}
          onClick={onAbrirFormulario}
          // Mismo azul y grosor que los nombres de los roles
          style={{ height: 44, fontWeight: 600, color: despierto ? palette.primary : undefined }}
        >
          {BOTON_CUENTA_CREADA}
        </Button>
      )}
    </>
  );
}
