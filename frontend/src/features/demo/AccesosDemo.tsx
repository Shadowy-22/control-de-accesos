import { Button, Divider, Flex, Typography } from 'antd';
import { AvisoDemo } from './AvisoDemo';
import { AvisoDespertando } from './AvisoDespertando';
import { useServidorDespierto } from './useServidorDespierto';
import { palette } from '../../app/theme';
import type { ApiSchema } from '../../shared/api/types';

type LoginRequest = ApiSchema<'LoginRequest'>;

// Cuentas de los datos de prueba. La contraseña ya es pública: está en el seed del repositorio.
const PASSWORD = 'Prueba123';
const CUENTAS = [
  { rol: 'Administrador', email: 'admin@seed.test', hace: 'Barrios, operadores y aprobación de empresas' },
  { rol: 'Operador', email: 'operador@seed.test', hace: 'Guardias, empresas habilitadas e historial' },
  { rol: 'Guardia', email: 'guardia@seed.test', hace: 'Ingresos y egresos en la garita' },
  { rol: 'Empresa', email: 'empresa.demo@seed.test', hace: 'Trabajadores y su documentación' },
];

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
      <Typography.Text strong style={{ marginBottom: 12 }}>Elegí con qué rol entrar:</Typography.Text>
      <Flex vertical gap={10}>
        {CUENTAS.map(({ rol, email, hace }) => (
          <Button
            key={email}
            block
            loading={entrandoCon === email}
            disabled={!despierto || (entrandoCon !== undefined && entrandoCon !== email)}
            onClick={() => onEntrar({ email, password: PASSWORD })}
            style={{ height: 'auto', padding: '10px 14px', justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal' }}
          >
            <Flex vertical>
              <span style={{ fontWeight: 600, color: palette.primary }}>{rol}</span>
              <span style={{ fontSize: 13, color: palette.textSecondary }}>{hace}</span>
            </Flex>
          </Button>
        ))}
      </Flex>
      {formularioAbierto ? (
        <>
          <Divider plain style={{ margin: '24px 0 8px' }}>Entrar con otra cuenta</Divider>
          <Typography.Text type="secondary" style={{ marginBottom: 16, textAlign: 'center' }}>
            Para cuentas creadas dentro de la demo.
          </Typography.Text>
        </>
      ) : (
        <Button type="link" disabled={!despierto} onClick={onAbrirFormulario} style={{ marginTop: 16, alignSelf: 'center' }}>
          Entrar con otra cuenta
        </Button>
      )}
    </>
  );
}
