import { useState, type ReactNode } from 'react';
import { Button, Checkbox, Flex, Modal, Typography } from 'antd';
import { CompassOutlined } from '@ant-design/icons';
import { BOTON_CUENTA_CREADA } from './AccesosDemo';
import { palette } from '../../app/theme';
import { usePantalla } from '../../shared/hooks/usePantalla';

const { Text, Paragraph } = Typography;

// Los pasos marcados se guardan en la pestaña: el recorrido cambia de cuenta varias veces y así se sabe por dónde se iba
const CLAVE = 'demo.guia';

interface Paso {
  cuenta: string;
  entrar: ReactNode;
  acciones: ReactNode[];
}

// Cada visitante crea su barrio, su Operador y su Guardia: el recorrido no depende de lo que hayan cambiado los demás.
// La empresa y la persona que se usan están protegidas (CuentasDemo, en el backend): nadie las puede modificar
const PASOS: Paso[] = [
  {
    cuenta: 'Administrador',
    entrar: 'Entrá con el botón «Administrador».',
    acciones: [
      <>En <b>Barrios privados</b>, tocá «Nuevo barrio» y completá los datos.</>,
      <>
        En tu barrio, abrí <b>Operador asignado</b> y elegí «Crear un nuevo Operador». Inventá un email y anotalo; de
        contraseña podés poner <b>Prueba123</b>. El barrio queda Activo.
      </>,
    ],
  },
  {
    cuenta: 'Tu Operador',
    entrar: `Cerrá sesión, tocá «${BOTON_CUENTA_CREADA}» y usá el email que inventaste.`,
    acciones: [
      <>En <b>Empresas y Monotributistas</b>, buscá «Mantenimiento Integral» y tocá «Habilitar».</>,
      <>En <b>Guardias</b>, creá un Guardia, también con un email inventado.</>,
    ],
  },
  {
    cuenta: 'Tu Guardia',
    entrar: `Cerrá sesión y entrá con el email del Guardia, también desde «${BOTON_CUENTA_CREADA}».`,
    acciones: [
      <>Buscá el DNI <b>42000101</b> y elegí otra empresa, por ejemplo Jardines del Oeste: no puede entrar, porque en tu
        barrio no está habilitada.</>,
      <>Buscalo de nuevo, elegí <b>Mantenimiento Integral S.R.L.</b> y registrá el ingreso.</>,
    ],
  },
  {
    cuenta: 'Empresa',
    entrar: 'Cerrá sesión y entrá con el botón «Empresa»: es Mantenimiento Integral S.R.L.',
    acciones: [
      <>En <b>Barrios habilitados</b> ahora aparece tu barrio.</>,
      <>En <b>Historial de accesos</b> está el ingreso que registró tu Guardia.</>,
    ],
  },
];

// Lo que más confunde a quien no conoce el sistema. Va acá y no en las pantallas, que solo dicen para qué son
const ACLARACIONES: ReactNode[] = [
  <>A una empresa la habilita <b>el Operador de cada barrio</b>, no el Administrador.</>,
  <>
    Un barrio deja de aparecer en <b>Barrios habilitados</b> si su Operador deshabilita a la empresa o si el
    Administrador lo desactiva. Los accesos anteriores siguen en el <b>Historial</b>.
  </>,
  <>En un barrio <b>Inactivo</b>, su Operador y sus Guardias no pueden entrar al sistema.</>,
  <>
    Un <b>egreso automático</b> lo registra el sistema y no el Guardia: por ejemplo, si se desactiva un barrio con gente
    adentro.
  </>,
  <>
    Un trabajador <b>dado de baja</b> ya no puede ingresar con esa empresa, pero no se borra: la Empresa lo encuentra con
    «Mostrar dados de baja» y lo puede reincorporar.
  </>,
];

function leerHechos(): number[] {
  try {
    const guardado: unknown = JSON.parse(sessionStorage.getItem(CLAVE) ?? '[]');
    return Array.isArray(guardado) ? guardado.filter((n): n is number => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

/**
 * Modo demo: botón flotante, a mano en todas las pantallas, que abre un recorrido de punta a punta por los cuatro
 * roles. Las pantallas dejan ESPACIO_GUIA libre abajo (shared/lib/demo.ts), para que el botón no tape nada al final, y
 * al pasar de un campo a otro con el teclado el campo queda arriba del botón (.guia-demo en index.css).
 */
export function GuiaDemo() {
  const { esCelular } = usePantalla();
  const [abierta, setAbierta] = useState(false);
  const [hechos, setHechos] = useState(leerHechos);

  const marcar = (paso: number, hecho: boolean) => {
    const nuevos = hechos.filter((n) => n !== paso).concat(hecho ? paso : []);
    setHechos(nuevos);
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(nuevos));
    } catch {
      // Sin sessionStorage: las marcas duran hasta recargar la página
    }
  };

  return (
    <>
      <Button
        type="primary"
        shape="round"
        size="large"
        icon={<CompassOutlined />}
        onClick={() => setAbierta(true)}
        aria-label="Cómo probar la demo"
        className="guia-demo"
        style={{
          position: 'fixed',
          insetInlineEnd: 16,
          bottom: 16,
          // Arriba del contenido y de los encabezados, y debajo de las ventanas y del menú del celular (1000)
          zIndex: 900,
          boxShadow: '0 4px 12px rgba(15, 39, 71, 0.3)',
        }}
      >
        {esCelular ? 'Guía' : 'Cómo probar la demo'}
      </Button>

      <Modal
        open={abierta}
        onCancel={() => setAbierta(false)}
        title="Cómo probar la demo"
        width={600}
        // Si no entra entera, se desliza el texto y no la ventana: el título y el botón quedan siempre a la vista
        styles={{ body: { maxHeight: 'calc(100dvh - 170px)', overflowY: 'auto' } }}
        footer={<Button type="primary" onClick={() => setAbierta(false)}>Entendido</Button>}
      >
        <Paragraph type="secondary">
          Podés entrar con los botones de cada rol y mirar libremente. Si querés ver cómo se conectan, seguí estos
          pasos: creás tu propio barrio, con sus cuentas, y registrás un ingreso de punta a punta. Cada cuenta ve solo lo
          suyo: por eso hay que cerrar sesión y entrar con otra.
        </Paragraph>
        <Paragraph type="secondary">
          Esos botones entran con cuentas de prueba ya armadas. Para usar una que creaste vos, tocá{' '}
          <b>«{BOTON_CUENTA_CREADA}»</b>, debajo de ellos.
        </Paragraph>
        <Flex vertical gap={12}>
          {PASOS.map(({ cuenta, entrar, acciones }, i) => {
            const hecho = hechos.includes(i);
            return (
              <div
                key={cuenta}
                style={{
                  padding: '12px 16px',
                  border: `1px solid ${palette.borderSoft}`,
                  borderRadius: 8,
                  background: hecho ? palette.tableHeader : palette.surface,
                }}
              >
                <Checkbox checked={hecho} onChange={(e) => marcar(i, e.target.checked)}>
                  <Text strong delete={hecho} style={{ fontSize: 15 }}>{i + 1}. {cuenta}</Text>
                </Checkbox>
                <div style={{ marginTop: 6 }}>{entrar}</div>
                <ul style={{ margin: '6px 0 0', paddingInlineStart: 20 }}>
                  {acciones.map((accion, j) => <li key={j}>{accion}</li>)}
                </ul>
              </div>
            );
          })}
        </Flex>
        <Text strong style={{ display: 'block', margin: '20px 0 6px', fontSize: 15 }}>Para tener en cuenta</Text>
        <ul style={{ margin: 0, paddingInlineStart: 20 }}>
          {ACLARACIONES.map((aclaracion, i) => <li key={i}>{aclaracion}</li>)}
        </ul>
        <Paragraph type="secondary" style={{ margin: '16px 0 0' }}>
          Todo lo que crees lo ven los demás visitantes y se borra a la noche. No uses datos reales.
        </Paragraph>
      </Modal>
    </>
  );
}
