import { useState } from 'react';
import { Alert, Button, Flex, Pagination, Select, Switch, Tooltip, Typography, App as AntdApp } from 'antd';
import type { TableColumnsType } from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { generatePath, useNavigate } from 'react-router';
import { useBarrios, useCambiarEstadoBarrio, type Barrio, type FiltroBarrio } from '../api/barrios';
import { AsignarOperadorSelect } from '../components/AsignarOperadorSelect';
import { ReemplazarOperadorBoton } from '../components/ReemplazarOperadorBoton';
import { getErrorMessage } from '../../../shared/lib/apiError';
import { textoUbicacion } from '../../ubicaciones/api/ubicaciones';
import { PATHS } from '../../../routes/paths';
import { palette } from '../../../app/theme';
import { EstadoVacio } from '../../../shared/components/EstadoVacio';
import { TablaResponsiva } from '../../../shared/components/TablaResponsiva';
import { usePaginaValida, useParametrosUrl } from '../../../shared/hooks/useParametrosUrl';
import { EncabezadoPagina } from '../../../shared/components/EncabezadoPagina';
import { Buscador } from '../../../shared/components/Buscador';
import { useBuscador } from '../../../shared/hooks/useBuscador';
import { useOrden, type CampoOrden } from '../../../shared/hooks/useOrden';

const { Text } = Typography;

// Ancho mínimo de la tabla: por debajo se desplaza de costado en lugar de apretar las columnas. Las columnas de
// contenido corto (Operador asignado, Estado, Acción) tienen ancho fijo; las de texto se reparten el resto, así en una
// pantalla ancha el espacio va a los textos y no queda aire entre columnas cortas.
const ANCHO_MINIMO_TABLA = 930;

// Selector de estado del listado (RF-34). Filtra el backend: con el paginado, el navegador solo tiene una página.
type FiltroBarrios = 'TODOS' | FiltroBarrio;

const OPCIONES_FILTRO: { value: FiltroBarrios; label: string }[] = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'ACTIVO', label: 'Activos' },
  { value: 'INACTIVO', label: 'Inactivos' },
  { value: 'SIN_OPERADOR', label: 'Sin Operador' },
];

const TAMANO_PAGINA = 10;

const CAMPOS_ORDEN: CampoOrden[] = [
  { campo: 'nombre', etiqueta: 'Barrio' },
  { campo: 'localidad', columna: 'ubicacion', etiqueta: 'Localidad' },
  { campo: 'direccion', etiqueta: 'Dirección' },
  { campo: 'operador', etiqueta: 'Operador' },
];

// US-10: listado de barrios privados (Administrador), paginado (RNF-08), con búsqueda y orden por columna.
// Todo va en la dirección (?pagina=2&filtro=ACTIVO&q=pilar): al recargar o al volver de Editar, sigue igual.
// US-45: filtro "Sin Operador" y asignación del Operador desde la columna "Operador asignado".
//
// Cómo quedan las acciones (propuesta del grupo, el wireframe está desactualizado en esta pantalla):
// - "Operador asignado": sin Operador, el desplegable para asignarlo (US-45); con Operador, su nombre y el ícono
//   "Reemplazar Operador" (US-14).
// - "Estado": interruptor con el texto adentro, "Activo" (verde) / "Inactivo" (gris) (US-12). Que el barrio no tiene
//   Operador ya lo muestra "Operador asignado", así que no se repite acá.
// - "Acción": el lápiz "Editar barrio" (US-11). Si se suman más acciones por barrio, se vuelve a un menú "⋯".
export function BarriosPage() {
  const navigate = useNavigate();
  const { message, modal } = AntdApp.useApp();
  const url = useParametrosUrl();
  const pagina = url.numero('pagina', 1);
  // Solo valores conocidos: un ?filtro=cualquiera se toma como "Todos"
  const filtroUrl = url.texto('filtro');
  const filtro: FiltroBarrios = OPCIONES_FILTRO.some((o) => o.value === filtroUrl) ? (filtroUrl as FiltroBarrios) : 'TODOS';
  const buscador = useBuscador(url);
  const orden = useOrden(url, CAMPOS_ORDEN, 'nombre-asc');
  const { data, error, isLoading, isPlaceholderData } = useBarrios({
    page: pagina,
    size: TAMANO_PAGINA,
    q: buscador.busqueda,
    filtro: filtro === 'TODOS' ? undefined : filtro,
    sort: orden.sort,
  });
  // Una página inexistente (?pagina=99), o que quedó vacía, va a la última con datos
  usePaginaValida(url, pagina, data?.totalPages);
  const cambiarEstadoBarrio = useCambiarEstadoBarrio();
  // Barrio al que se le está cambiando el estado: su interruptor muestra que está cargando
  const [cambiandoId, setCambiandoId] = useState<number | null>(null);

  // US-12: el backend valida (activar sin Operador, por ejemplo) y devuelve el mensaje que se muestra
  const cambiarEstado = async (barrio: Barrio, activo: boolean) => {
    setCambiandoId(barrio.id);
    try {
      await cambiarEstadoBarrio.mutateAsync({ id: barrio.id, activo });
      message.success(`${barrio.nombre} quedó ${activo ? 'Activo' : 'Inactivo'}.`);
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setCambiandoId(null);
    }
  };

  // Activar es directo; desactivar pide confirmar, porque cierra los ingresos abiertos de sus trabajadores
  const alTocarElInterruptor = (barrio: Barrio, activar: boolean) => {
    if (activar) {
      void cambiarEstado(barrio, true);
      return;
    }
    modal.confirm({
      title: '¿Querés desactivar el barrio?',
      content:
        'Su Operador y sus Guardias no podrán entrar al sistema, y a quienes estén adentro se les registra el egreso. Podrás reactivarlo más adelante.',
      okText: 'Desactivar barrio',
      cancelText: 'Cancelar',
      okButtonProps: { danger: true },
      onOk: () => cambiarEstado(barrio, false),
    });
  };

  // Barrio, Localidad y Dirección bajan de renglón si no entran: son lo que identifica al barrio y con "…" en un solo
  // renglón no se distinguían ("Barrio Las …"). Solo un texto DEMASIADO largo, que pasa de 2 renglones, se corta con
  // "…" y se ve completo al pasar el mouse. La fila ya es alta por el desplegable: 2 renglones casi no la agrandan.
  // Los anchos suman ANCHO_MINIMO_TABLA (regla en TablaResponsiva)
  const columns: TableColumnsType<Barrio> = [
    {
      title: 'Barrio',
      dataIndex: 'nombre',
      key: 'nombre',
      width: 160,
      render: (nombre: string) => <DosRenglones texto={nombre} />,
    },
    {
      // T-11: título del wireframe ("Localidad") y la ubicación completa, "Provincia, Localidad". Un barrio anterior que no coincidió con el catálogo se completa en Editar.
      title: 'Localidad',
      key: 'ubicacion',
      width: 155,
      render: (_, barrio) => {
        const ubicacion = textoUbicacion(barrio.provincia, barrio.localidad);
        return ubicacion ? <DosRenglones texto={ubicacion} /> : <Text type="secondary">Sin cargar</Text>;
      },
    },
    {
      title: 'Dirección',
      dataIndex: 'direccion',
      key: 'direccion',
      width: 150,
      render: (direccion: string) => <DosRenglones texto={direccion} />,
    },
    {
      // Con Operador: su nombre. Sin Operador: el desplegable para asignarlo (US-45)
      title: 'Operador asignado',
      key: 'operador',
      // Para que entre un email de largo común al lado del botón. El desplegable mide 190 + 20 de margen de cada lado
      width: 255,
      // Sin ellipsis en la columna: cortaría también el desplegable y le agregaría "…". Solo se corta el nombre.
      render: (_, barrio) => {
        if (barrio.operadorId === null) {
          return <AsignarOperadorSelect barrio={barrio} />;
        }
        const nombre = `${barrio.operadorNombre} ${barrio.operadorApellido}`;
        return (
          // El nombre a la izquierda y el botón a la derecha, con borde: se lee como acción y no como adorno del nombre
          <Flex align="center" justify="space-between" gap={8}>
            {/* Con el email: es con lo que el Operador inicia sesión, y distingue a dos con el mismo nombre */}
            <Flex vertical style={{ minWidth: 0 }}>
              <Text ellipsis={{ tooltip: nombre }}>{nombre}</Text>
              <Text type="secondary" ellipsis={{ tooltip: barrio.operadorEmail }} style={{ fontSize: 13 }}>
                {barrio.operadorEmail}
              </Text>
            </Flex>
            <ReemplazarOperadorBoton barrio={barrio} />
          </Flex>
        );
      },
    },
    {
      // US-10, criterio 3: un barrio recién creado figura Inactivo; que no tiene Operador lo dice "Operador asignado"
      // con el desplegable "Asignar un Operador" (no se repite "– sin Operador" acá)
      title: 'Estado',
      key: 'estado',
      width: 120,
      // Centrado, igual que Acción: los controles de largo fijo se leen mejor al medio de su columna
      align: 'center',
      render: (_, barrio) => {
        const activo = barrio.estado === 'ACTIVO';
        return (
          <>
            <Switch
              checked={activo}
              checkedChildren="Activo"
              unCheckedChildren="Inactivo"
              aria-label={activo ? 'Desactivar barrio' : 'Activar barrio'}
              // Verde activo, gris inactivo (no rojo: un barrio inactivo no tiene un error). El gris es el del texto
              // secundario para que "Inactivo" en blanco se lea bien
              style={{ backgroundColor: activo ? palette.success : palette.textSecondary }}
              loading={cambiandoId === barrio.id}
              onChange={(checked) => alTocarElInterruptor(barrio, checked)}
            />
          </>
        );
      },
    },
    {
      // US-11: editar los datos del barrio. Una sola acción por barrio: el lápiz directo, sin menú "⋯"
      title: 'Acción',
      key: 'accion',
      width: 90,
      align: 'center',
      render: (_, barrio) => (
        <Tooltip title="Editar barrio">
          <Button
            size="small"
            icon={<EditOutlined />}
            aria-label="Editar barrio"
            onClick={() => navigate(generatePath(PATHS.barrioEditar, { id: String(barrio.id) }))}
          />
        </Tooltip>
      ),
    },
  ];

  // En la tarjeta, el Operador y su email van en dos renglones, cada uno con su etiqueta, como el resto de los datos
  const columnasTarjeta = columns.flatMap((columna): TableColumnsType<Barrio> => {
    if (columna.key !== 'operador') return [columna];
    return [
      {
        ...columna,
        render: (_, barrio) =>
          barrio.operadorId === null ? (
            // Texto corto: en el celular no entra más, y la etiqueta ya dice "Operador asignado"
            <AsignarOperadorSelect barrio={barrio} placeholder="Asignar" />
          ) : (
            <Flex align="center" justify="flex-end" gap={8}>
              {barrio.operadorNombre} {barrio.operadorApellido}
              <ReemplazarOperadorBoton barrio={barrio} />
            </Flex>
          ),
      },
      { title: 'Email', key: 'operadorEmail', render: (_, barrio) => barrio.operadorEmail ?? null },
    ];
  });

  return (
    <Flex vertical gap={16}>
      <EncabezadoPagina
        titulo="Barrios privados"
        descripcion="Barrios registrados y el Operador a cargo de cada uno"
        style={{ marginBottom: 0 }}
        accion={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(PATHS.barrioNuevo)}>
            Nuevo barrio
          </Button>
        }
        filtros={
          <>
          <Buscador buscador={buscador} etiqueta="Buscar barrio" detalle="por nombre, localidad, dirección u Operador" />
          <Flex align="center" gap={8}>
            <Text style={{ whiteSpace: 'nowrap' }}>Estado:</Text>
            {/* Cambiar el filtro vuelve a la página 1 */}
            <Select<FiltroBarrios>
              value={filtro}
              onChange={(valor) => url.cambiar({ filtro: valor === 'TODOS' ? null : valor, pagina: null })}
              options={OPCIONES_FILTRO}
              style={{ minWidth: 160 }}
            />
          </Flex>
          </>
        }
      />

      {error && <Alert type="error" showIcon title="No se pudieron cargar los barrios" description={getErrorMessage(error)} />}

      <TablaResponsiva<Barrio>
        columnaTitulo="nombre"
        columnaAcciones="accion"
        orden={orden}
        rowKey="id"
        bordered
        columns={columns}
        columnasTarjeta={columnasTarjeta}
        dataSource={data?.content ?? []}
        loading={isLoading || isPlaceholderData || buscador.pendiente}
        pagination={false}
        // Distribución fija: con 'max-content' la tabla crece con el texto y los "…" no llegan a aparecer.
        // En pantallas angostas (menos de ANCHO_MINIMO_TABLA) la tabla se desplaza horizontalmente.
        tableLayout="fixed"
        scroll={{ x: ANCHO_MINIMO_TABLA }}
        locale={{
          emptyText: (
            <EstadoVacio
              mensaje={
                filtro === 'TODOS' && !buscador.busqueda
                  ? 'Todavía no hay barrios cargados'
                  : 'No se encontraron resultados con los filtros aplicados'
              }
            />
          ),
        }}
      />

      <Flex justify="center">
        <Pagination
          current={pagina}
          pageSize={TAMANO_PAGINA}
          total={data?.totalElements ?? 0}
          showSizeChanger={false}
          hideOnSinglePage
          onChange={(p) => url.cambiar({ pagina: p })}
        />
      </Flex>
    </Flex>
  );
}

// Hasta 2 renglones; si el texto sigue, "…" y el texto completo al pasar el mouse
function DosRenglones({ texto }: { texto: string }) {
  return (
    <Typography.Paragraph ellipsis={{ rows: 2, tooltip: texto }} style={{ margin: 0 }}>
      {texto}
    </Typography.Paragraph>
  );
}
