import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Alert,
  App,
  Avatar,
  Button,
  Card,
  ConfigProvider,
  Flex,
  Form,
  Input,
  Radio,
  Spin,
  Tag,
  Typography,
} from 'antd';
import {
  ExclamationCircleOutlined,
  SearchOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { IconDoorEnter, IconDoorExit } from '@tabler/icons-react';
import { garitaTheme, palette } from '../../../app/theme';
import {
  useBuscarPorDni,
  useVerificarAcceso,
  useRegistrarIngreso,
  useRegistrarEgreso,
  useFotoVinculo,
  type BusquedaDniResponse,
  type VinculoResultado,
} from '../api/garitaApi';
import { getErrorMessage } from '../../../shared/lib/apiError';
import { useCurrentUser } from '../../auth/api/useCurrentUser';
import { useMiBarrio } from '../../barrios/api/barrios';
import { BotonCambiarPassword } from '../../auth/components/BotonCambiarPassword';
import { BotonCerrarSesion } from '../../auth/components/BotonCerrarSesion';
import { Logo } from '../../../shared/components/Logo';
import { usePantalla } from '../../../shared/hooks/usePantalla';
import { ES_DEMO, ESPACIO_GUIA } from '../../../shared/lib/demo';
import { CambiarDeRol } from '../../demo/CambiarDeRol';

const { Title, Text, Paragraph } = Typography;

type PasoGarita = 'BUSQUEDA' | 'SELECCION_EMPRESA' | 'HABILITADO' | 'DENEGADO' | 'REGISTRAR_EGRESO';

/* ========================================================================= */
/* COMPONENTES REUTILIZABLES DE GARITA                                       */
/* ========================================================================= */

/** Barra superior fija del guardia (misma paleta azul institucional del menú general) */
function GaritaHeader() {
  const user = useCurrentUser();
  const { data: barrio } = useMiBarrio();
  return (
    <header
      style={{
        width: '100%',
        // El padding va dentro del 100%: si no, el encabezado es 32 px más ancho que la pantalla (scroll horizontal)
        boxSizing: 'border-box',
        backgroundColor: palette.sidebar,
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '12px 16px',
        display: 'flex',
        justifyContent: 'center',
        boxShadow: '0 2px 4px rgba(0,0,0,0.12)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          width: '100%',
          // A lo ancho de la pantalla: logo y nombre a la izquierda, cerrar sesión a la derecha
          maxWidth: 1200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Logo size={32} sobreOscuro />

        <div
          style={{
            width: 1,
            height: 24,
            backgroundColor: 'rgba(255, 255, 255, 0.25)',
            margin: '0 12px',
          }}
        />

        {/* Quién está de guardia y en qué barrio. En el celular el email puede no entrar entero: se corta con "…" */}
        <Flex vertical style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
          <Text strong ellipsis style={{ fontSize: 15, color: palette.sidebarTextActive }}>
            Guardia: {user?.nombre ?? user?.email}
          </Text>
          <Text ellipsis style={{ fontSize: 13, color: palette.sidebarText }}>
            {[barrio?.nombre, user?.email].filter(Boolean).join(' · ')}
          </Text>
        </Flex>

        <div
          style={{
            width: 1,
            height: 24,
            backgroundColor: 'rgba(255, 255, 255, 0.25)',
            margin: '0 12px',
          }}
        />

        {/* US-05: el mismo botón y la misma confirmación que el menú lateral de los demás roles */}
        <BotonCerrarSesion ayudaEn="bottom" style={{ color: palette.sidebarTextActive }} />
      </div>
    </header>
  );
}

/** Título estándar en dos líneas de las tarjetas de Garita */
function GaritaTitulo({ marginBottom = 28 }: { marginBottom?: number }) {
  const { esCelular } = usePantalla();
  return (
    <>
      <Title
        level={2}
        style={{
          textAlign: 'center',
          margin: 0,
          fontWeight: 700,
          fontSize: esCelular ? 24 : 30,
          color: palette.text,
        }}
      >
        Control de acceso
      </Title>
      <Title
        level={3}
        style={{
          textAlign: 'center',
          margin: `6px 0 ${esCelular ? marginBottom : 36}px`,
          fontWeight: 700,
          fontSize: esCelular ? 20 : 22,
          color: palette.text,
        }}
      >
        Ingreso / Egreso
      </Title>
    </>
  );
}

/**
 * Ficha con la foto, el nombre, el DNI, la Empresa y un aviso si no hay foto.
 * Cada Empresa o Monotributista carga sus propios datos del trabajador, así que la ficha muestra los del
 * vínculo que corresponde a la pantalla (el elegido, o el del ingreso activo) y no los mezcla (US-37 CA-3).
 * En tablet y escritorio ocupa su propia columna, con la foto arriba y bien grande.
 */
function FichaTrabajador({
  dni,
  vinculo,
  nombreVinculo,
  marginBottom = 24,
}: {
  dni: string;
  vinculo: VinculoResultado | undefined;
  nombreVinculo?: string;
  marginBottom?: number;
}) {
  const { esCelular } = usePantalla();
  const foto = useFotoVinculo(dni, vinculo);
  const sinFoto = !vinculo?.tieneFoto || foto.error;
  return (
    <Flex
      vertical={!esCelular}
      gap={esCelular ? 16 : 20}
      align="center"
      style={{ marginBottom: esCelular ? marginBottom : 0 }}
    >
      <Avatar
        // Grande para que el Guardia compare la cara con la persona. El tamaño es el mismo con o sin foto:
        // si cambiara al elegir otro vínculo, la lista de vínculos se correría debajo del mouse
        size={esCelular ? 88 : 180}
        src={foto.url}
        alt={foto.url ? `Foto de ${vinculo?.nombre} ${vinculo?.apellido}` : undefined}
        icon={<UserOutlined />}
        style={{ backgroundColor: palette.primary, flexShrink: 0 }}
      />
      {/* minWidth 0: sin esto la columna no se achica más que su texto y en un celular de 320 px la ficha
          se sale de la tarjeta. Los nombres largos y el aviso pasan a la línea siguiente en lugar de cortarse */}
      <Flex
        vertical
        align={esCelular ? undefined : 'center'}
        style={{
          minWidth: 0,
          overflowWrap: 'anywhere',
          ...(esCelular ? { flex: 1 } : { maxWidth: '100%', textAlign: 'center' }),
        }}
      >
        <Title level={4} style={{ margin: 0, fontWeight: 700, fontSize: esCelular ? 17 : 24 }}>
          {vinculo?.nombre} {vinculo?.apellido}
        </Title>
        <Text style={{ fontSize: esCelular ? 15 : 18, color: palette.textSecondary }}>
          DNI: {dni}
        </Text>
        {nombreVinculo && (
          <Text strong style={{ fontSize: esCelular ? 14 : 17, color: palette.textSecondary, marginTop: 2 }}>
            {nombreVinculo}
          </Text>
        )}
        {sinFoto && (
          <Tag
            color="warning"
            icon={<ExclamationCircleOutlined />}
            // El Tag no corta el texto por defecto (nowrap): en pantallas angostas el aviso ocupa dos líneas
            style={{
              marginTop: esCelular ? 4 : 10,
              width: 'fit-content',
              maxWidth: '100%',
              whiteSpace: 'normal',
              fontSize: esCelular ? 12 : 14,
              ...(esCelular ? {} : { padding: '4px 10px' }),
            }}
          >
            Sin foto: solicitar DNI físico
          </Tag>
        )}
      </Flex>
    </Flex>
  );
}

/** Tarjeta blanca contenedora principal */
function GaritaCard({
  children,
  padding = '36px 24px',
}: {
  children: ReactNode;
  padding?: string;
}) {
  const { esCelular } = usePantalla();
  return (
    <Card
      variant="outlined"
      style={{
        borderRadius: 8,
        borderColor: palette.border,
        backgroundColor: palette.surface,
      }}
      styles={{ body: { padding: esCelular ? padding : 40 } }}
    >
      {children}
    </Card>
  );
}

/**
 * Pantalla sobre un trabajador ya encontrado. En el celular va todo en una columna; en tablet y escritorio, la persona
 * a la izquierda y, a la derecha, lo que el Guardia tiene que decidir.
 */
function GaritaTrabajador({ ficha, children }: { ficha: ReactNode; children: ReactNode }) {
  const { esCelular } = usePantalla();
  return (
    <GaritaCard>
      <GaritaTitulo />
      {esCelular ? (
        <>
          {ficha}
          {children}
        </>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 5fr) minmax(0, 7fr)', gap: 40, alignItems: 'center' }}>
          {ficha}
          <div>{children}</div>
        </div>
      )}
    </GaritaCard>
  );
}

/** Franja de color con el resultado: tiene que leerse de un vistazo, también a un paso de la pantalla */
function GaritaFranja({ color, style, children }: { color: string; style?: CSSProperties; children: ReactNode }) {
  const { esCelular } = usePantalla();
  return (
    <div
      style={{
        backgroundColor: color,
        color: palette.surface,
        textAlign: 'center',
        padding: esCelular ? '16px 12px' : '28px 16px',
        borderRadius: 6,
        fontWeight: 700,
        fontSize: esCelular ? 18 : 26,
        letterSpacing: '0.5px',
        boxShadow: `0 2px 4px ${color}33`,
        ...(esCelular ? style : { marginBottom: 24 }),
      }}
    >
      {children}
    </div>
  );
}

/** Botones de cada pantalla: uno al lado del otro en el celular; en tablet y escritorio, grandes y uno por renglón */
function GaritaAcciones({ children }: { children: ReactNode }) {
  const { esCelular } = usePantalla();
  const acciones = useRef<HTMLDivElement>(null);
  // En un celular bajo los botones quedaban fuera de la pantalla: baja lo justo para que se vean. Si ya se ven, no mueve nada
  useEffect(() => {
    // Con llaves: en los navegadores nuevos scrollIntoView devuelve una promesa, y React la tomaría como la limpieza
    acciones.current?.scrollIntoView({ block: 'nearest' });
  }, []);
  return <Flex ref={acciones} gap={12} vertical={!esCelular} wrap={esCelular}>{children}</Flex>;
}

function estiloAccion(esCelular: boolean, principal = false): CSSProperties {
  return {
    ...(esCelular ? { flex: 1, height: 46, fontSize: 15 } : { width: '100%', height: 56, fontSize: 18 }),
    ...(principal ? { fontWeight: 600 } : {}),
  };
}

/* ========================================================================= */
/* PÁGINA PRINCIPAL DE GARITA (US-37, US-38, US-39, US-40)                    */
/* ========================================================================= */
export function GaritaPage() {
  const { message } = App.useApp();
  const { esCelular } = usePantalla();

  // Estados del flujo
  const [paso, setPaso] = useState<PasoGarita>('BUSQUEDA');
  const [trabajador, setTrabajador] = useState<BusquedaDniResponse | null>(null);
  const [vinculoSeleccionado, setVinculoSeleccionado] = useState<VinculoResultado | null>(null);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);
  const [motivoDenegado, setMotivoDenegado] = useState<string>('');

  const buscarMutation = useBuscarPorDni();
  const verificarMutation = useVerificarAcceso();
  const ingresoMutation = useRegistrarIngreso();
  const egresoMutation = useRegistrarEgreso();

  // ── US-37: Búsqueda por DNI ────────────────────────────────────────────────
  const onBuscar = (values: { dni: string }) => {
    const limpio = values.dni?.trim();
    if (!limpio) return;

    setErrorBusqueda(null);
    setMotivoDenegado('');

    buscarMutation.mutate(limpio, {
      onSuccess: (data) => {
        setTrabajador(data);

        // US-37 CA-4: Si tiene ingreso activo en el barrio -> Pantalla REGISTRAR EGRESO directa (amarilla)
        if (data.ingresoActivo) {
          setPaso('REGISTRAR_EGRESO');
        } else if (data.vinculosBusqueda.length > 1) {
          // Si tiene más de una empresa/vínculo -> Pantalla de selección
          setVinculoSeleccionado(data.vinculosBusqueda[0]);
          setPaso('SELECCION_EMPRESA');
        } else if (data.vinculosBusqueda.length === 1) {
          // Si tiene una sola empresa -> Verificar directo (US-38)
          const unico = data.vinculosBusqueda[0];
          setVinculoSeleccionado(unico);
          ejecutarVerificacion(unico);
        } else {
          setErrorBusqueda('No se encontró un trabajador con este DNI');
        }
      },
      onError: (err) => {
        setTrabajador(null);
        setErrorBusqueda(getErrorMessage(err));
      },
    });
  };

  // ── US-38: Verificación de Acceso ──────────────────────────────────────────
  const ejecutarVerificacion = (vinculo: VinculoResultado) => {
    if (!vinculo.trabajadorId) return;

    verificarMutation.mutate(vinculo.trabajadorId, {
      onSuccess: (res) => {
        if (res.habilitado) {
          setPaso('HABILITADO');
        } else {
          setMotivoDenegado(res.motivo || 'No habilitado para ingresar');
          setPaso('DENEGADO');
        }
      },
      onError: (err) => {
        setMotivoDenegado(getErrorMessage(err));
        setPaso('DENEGADO');
      },
    });
  };

  // ── US-39: Registrar ingreso ───────────────────────────────────────────────
  const onRegistrarIngreso = () => {
    if (!vinculoSeleccionado?.trabajadorId) return;

    ingresoMutation.mutate(vinculoSeleccionado.trabajadorId, {
      onSuccess: () => {
        message.success('Ingreso registrado correctamente');
        volverABusqueda();
      },
      onError: (err) => {
        message.error(getErrorMessage(err));
      },
    });
  };

  // ── US-40: Registrar egreso ────────────────────────────────────────────────
  const onRegistrarEgreso = (trabajadorId: number) => {
    egresoMutation.mutate(trabajadorId, {
      onSuccess: () => {
        message.success('Egreso registrado correctamente');
        volverABusqueda();
      },
      onError: (err) => {
        message.error(getErrorMessage(err));
      },
    });
  };

  const volverABusqueda = () => {
    setPaso('BUSQUEDA');
    setTrabajador(null);
    setVinculoSeleccionado(null);
    setErrorBusqueda(null);
    setMotivoDenegado('');
  };

  const volverASeleccionOABusqueda = () => {
    if (trabajador && trabajador.vinculosBusqueda.length > 1) {
      setPaso('SELECCION_EMPRESA');
    } else {
      volverABusqueda();
    }
  };

  return (
    <ConfigProvider theme={garitaTheme} componentSize="large">
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: palette.background,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Barra superior fija */}
        <GaritaHeader />

        {/* Celular: una columna angosta, desde arriba. Tablet y escritorio: más ancho y centrado también en el alto */}
        <div
          style={{
            width: '100%',
            maxWidth: esCelular ? 420 : paso === 'BUSQUEDA' ? 600 : 920,
            boxSizing: 'border-box',
            padding: `${esCelular ? 60 : 24}px 16px ${(esCelular ? 40 : 24) + ESPACIO_GUIA}px`,
            marginBlock: esCelular ? undefined : 'auto',
          }}
        >
          {/* ========================================================================= */}
          {/* PANTALLA 1: BÚSQUEDA POR DNI (Wireframe Screen 2)                         */}
          {/* ========================================================================= */}
          {paso === 'BUSQUEDA' && (
            <Flex vertical gap={16}>
              <GaritaCard padding="40px 24px">
                <GaritaTitulo marginBottom={36} />

                {errorBusqueda && (
                  <Alert
                    type="error"
                    showIcon
                    title={errorBusqueda}
                    style={{
                      marginBottom: 28,
                      borderRadius: 6,
                    }}
                  />
                )}

                <Form
                  layout="vertical"
                  onFinish={onBuscar}
                  requiredMark={false}
                  onValuesChange={() => setErrorBusqueda(null)}
                >
                  <Form.Item
                    name="dni"
                    rules={[
                      { required: true, message: 'Ingresá el número de DNI' },
                      { pattern: /^[0-9]+$/, message: 'Solo números, sin puntos' },
                    ]}
                    style={{ marginBottom: esCelular ? 60 : 24 }}
                  >
                    <Input
                      placeholder="Ingresá el DNI..."
                      maxLength={8}
                      allowClear
                      autoFocus
                      inputMode="numeric"
                      style={{
                        height: esCelular ? 50 : 60,
                        fontSize: esCelular ? 16 : 20,
                        borderColor: palette.border,
                        borderRadius: 6,
                        marginTop: 10,
                        marginBottom: 10,
                      }}
                    />
                  </Form.Item>

                  <Flex justify="center" style={{ marginTop: 8 }}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={buscarMutation.isPending}
                      icon={<SearchOutlined />}
                      block={!esCelular}
                      style={{
                        height: esCelular ? 48 : 56,
                        paddingInline: 40,
                        fontSize: esCelular ? 16 : 18,
                        fontWeight: 600,
                        borderRadius: 6,
                      }}
                    >
                      Buscar Trabajador
                    </Button>
                  </Flex>
                </Form>
              </GaritaCard>

              {ES_DEMO && (
                <Alert
                  type="info"
                  showIcon
                  style={{ padding: '16px 12px' }}
                  title="Probá con uno de estos DNI"
                  description={
                    <>
                      <div>30444555: documentación al día</div>
                      <div>30333444: ART vencida</div>
                      <div>42000101: trabaja para varias empresas</div>
                      <div style={{ marginTop: 8 }}>Los datos son inventados. <CambiarDeRol /></div>
                    </>
                  }
                />
              )}

              {/* US-07 */}
              <BotonCambiarPassword forma="boton" />
            </Flex>
          )}

          {/* Spinner durante la verificación */}
          {verificarMutation.isPending && (
            <Flex justify="center" align="center" style={{ padding: 48 }}>
              <Spin size="large" description="Verificando habilitación..." />
            </Flex>
          )}

          {/* ========================================================================= */}
          {/* PANTALLA 2: ELEGIR EMPRESA (Wireframe Screen 3)                           */}
          {/* ========================================================================= */}
          {!verificarMutation.isPending && paso === 'SELECCION_EMPRESA' && trabajador && (
            <GaritaTrabajador
              // La ficha muestra el vínculo marcado en la lista; al buscar queda marcado el primero
              ficha={
                <FichaTrabajador
                  dni={trabajador.dni}
                  vinculo={vinculoSeleccionado ?? trabajador.vinculosBusqueda[0]}
                  marginBottom={20}
                />
              }
            >
              <Paragraph
                style={{
                  fontSize: esCelular ? 14 : 16,
                  color: palette.textSecondary,
                  marginBottom: 18,
                  marginTop: esCelular ? 25 : 0,
                }}
              >
                El trabajador tiene más de un vínculo registrado.
                <br />
                <Text strong style={{ color: palette.text, fontSize: esCelular ? 15 : 18 }}>
                  ¿Bajo qué Empresa o Monotributista ingresa hoy?
                </Text>
              </Paragraph>

              <Radio.Group
                value={vinculoSeleccionado?.trabajadorId}
                onChange={(e) => {
                  const sel = trabajador.vinculosBusqueda.find(
                    (v) => v.trabajadorId === e.target.value,
                  );
                  if (sel) setVinculoSeleccionado(sel);
                }}
                style={{ width: '100%', marginBottom: 28 }}
              >
                <Flex vertical gap={10}>
                  {trabajador.vinculosBusqueda.map((v) => (
                    <Card
                      key={v.trabajadorId}
                      size="small"
                      hoverable
                      onClick={() => setVinculoSeleccionado(v)}
                      style={{
                        cursor: 'pointer',
                        borderRadius: 6,
                        borderColor:
                          vinculoSeleccionado?.trabajadorId === v.trabajadorId
                            ? palette.primary
                            : palette.borderSoft,
                      }}
                      styles={{ body: { padding: esCelular ? '10px 14px' : '11px 18px' } }}
                    >
                      <Radio value={v.trabajadorId} style={{ width: '100%' }}>
                        <Text strong style={{ fontSize: esCelular ? 15 : 17, color: palette.text }}>
                          {v.nombreVinculo}
                        </Text>
                      </Radio>
                    </Card>
                  ))}
                </Flex>
              </Radio.Group>

              {/* También en fila en las pantallas grandes: con varias empresas, uno por renglón no entraba en una notebook */}
              <Flex gap={12} wrap={esCelular}>
                <Button
                  type="primary"
                  onClick={() => vinculoSeleccionado && ejecutarVerificacion(vinculoSeleccionado)}
                  style={{ ...estiloAccion(esCelular, true), flex: 2 }}
                >
                  Continuar con el ingreso
                </Button>
                <Button
                  onClick={volverABusqueda}
                  style={{ ...estiloAccion(esCelular), flex: 1 }}
                >
                  Cancelar
                </Button>
              </Flex>
            </GaritaTrabajador>
          )}

          {/* ========================================================================= */}
          {/* PANTALLA: REGISTRAR EGRESO (Wireframe pantalla amarilla / US-37 CA-4)     */}
          {/* ========================================================================= */}
          {!verificarMutation.isPending && paso === 'REGISTRAR_EGRESO' && trabajador?.ingresoActivo && (
            <GaritaTrabajador
              // En el egreso no se elige vínculo: la ficha muestra el vínculo con el que entró
              ficha={
                <FichaTrabajador
                  dni={trabajador.dni}
                  vinculo={
                    trabajador.vinculosBusqueda.find(
                      (v) => v.trabajadorId === trabajador.ingresoActivo?.trabajadorId,
                    ) ?? trabajador.vinculosBusqueda[0]
                  }
                  nombreVinculo={trabajador.ingresoActivo.nombreVinculo}
                  marginBottom={28}
                />
              }
            >

              <GaritaFranja color={palette.warning} style={{ marginTop: 40, marginBottom: 60 }}>REGISTRAR EGRESO</GaritaFranja>

              <GaritaAcciones>
                <Button
                  type="primary"
                  loading={egresoMutation.isPending}
                  icon={<IconDoorExit size={20} />}
                  onClick={() => {
                    if (!trabajador.ingresoActivo?.trabajadorId) return;
                    onRegistrarEgreso(trabajador.ingresoActivo.trabajadorId);
                  }}
                  style={{
                    ...estiloAccion(esCelular, true),
                    backgroundColor: palette.warning,
                    borderColor: palette.warning,
                  }}
                >
                  Registrar egreso
                </Button>
                <Button
                  onClick={volverABusqueda}
                  style={estiloAccion(esCelular)}
                >
                  Cancelar
                </Button>
              </GaritaAcciones>
            </GaritaTrabajador>
          )}

          {/* ========================================================================= */}
          {/* PANTALLA 3: ACCESO HABILITADO (Wireframe Screen 7) — US-39                */}
          {/* ========================================================================= */}
          {!verificarMutation.isPending && paso === 'HABILITADO' && trabajador && (
            <GaritaTrabajador
              ficha={
                <FichaTrabajador
                  dni={trabajador.dni}
                  vinculo={vinculoSeleccionado ?? trabajador.vinculosBusqueda[0]}
                  nombreVinculo={vinculoSeleccionado?.nombreVinculo}
                  marginBottom={28}
                />
              }
            >

              <GaritaFranja color={palette.success} style={{ marginTop: 40, marginBottom: 60 }}>ACCESO HABILITADO</GaritaFranja>

              <GaritaAcciones>
                <Button
                  type="primary"
                  icon={<IconDoorEnter size={20} />}
                  loading={ingresoMutation.isPending}
                  onClick={onRegistrarIngreso}
                  style={estiloAccion(esCelular, true)}
                >
                  Registrar ingreso
                </Button>
                <Button
                  onClick={volverABusqueda}
                  disabled={ingresoMutation.isPending}
                  style={estiloAccion(esCelular)}
                >
                  Cancelar
                </Button>
              </GaritaAcciones>
            </GaritaTrabajador>
          )}

          {/* ========================================================================= */}
          {/* PANTALLA 4: ACCESO DENEGADO (Wireframe Screen 5)                          */}
          {/* ========================================================================= */}
          {!verificarMutation.isPending && paso === 'DENEGADO' && trabajador && (
            <GaritaTrabajador
              ficha={
                <FichaTrabajador
                  dni={trabajador.dni}
                  vinculo={vinculoSeleccionado ?? trabajador.vinculosBusqueda[0]}
                  nombreVinculo={vinculoSeleccionado?.nombreVinculo}
                  marginBottom={24}
                />
              }
            >

              <GaritaFranja color={palette.error} style={{ marginBottom: 16 }}>ACCESO DENEGADO</GaritaFranja>

              <div style={{ textAlign: 'center', marginBottom: 28 }}>
                <Text strong style={{ fontSize: esCelular ? 15 : 18, color: palette.text }}>
                  Motivo: {motivoDenegado}
                </Text>
              </div>

              <GaritaAcciones>
                <Button
                  type="primary"
                  onClick={volverABusqueda}
                  style={estiloAccion(esCelular, true)}
                >
                  Nueva búsqueda
                </Button>

                <Button onClick={volverASeleccionOABusqueda} style={estiloAccion(esCelular)}>
                  Volver
                </Button>
              </GaritaAcciones>
            </GaritaTrabajador>
          )}
        </div>
      </div>
    </ConfigProvider>
  );
}
