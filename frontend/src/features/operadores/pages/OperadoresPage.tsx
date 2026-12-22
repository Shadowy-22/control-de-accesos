import { Button, Dropdown, Flex, Pagination, Select } from 'antd';
import type { MenuProps, TableColumnsType } from 'antd';
import { MoreOutlined } from '@ant-design/icons';
import { generatePath, useNavigate } from 'react-router';
import { palette } from '../../../app/theme';
import { ANCHO_COLUMNA_ESTADO, EstadoTag } from '../../../shared/components/EstadoTag';
import { EncabezadoPagina } from '../../../shared/components/EncabezadoPagina';
import { Buscador } from '../../../shared/components/Buscador';
import { useBuscador } from '../../../shared/hooks/useBuscador';
import { useOrden, type CampoOrden } from '../../../shared/hooks/useOrden';
import { EstadoVacio } from '../../../shared/components/EstadoVacio';
import { TablaResponsiva } from '../../../shared/components/TablaResponsiva';
import { usePaginaValida, useParametrosUrl } from '../../../shared/hooks/useParametrosUrl';
import { getErrorMessage } from '../../../shared/lib/apiError';
import { PATHS } from '../../../routes/paths';
import { ES_DEMO } from '../../../shared/lib/demo';
import { useOperadores, type EstadoOperador, type OperadorListado } from '../api/operadores';

const TAMANO_PAGINA = 10;

const CAMPOS_ORDEN: CampoOrden[] = [
  { campo: 'nombre', etiqueta: 'Nombre' },
  { campo: 'email', etiqueta: 'Email' },
  { campo: 'barrio', columna: 'barrioNombre', etiqueta: 'Barrio' },
];

const ESTADOS: EstadoOperador[] = ['DISPONIBLE', 'OCUPADO'];

const OPCIONES_ESTADO: { value: EstadoOperador | 'TODOS'; label: string }[] = [
  { value: 'TODOS', label: 'Todos los estados' },
  { value: 'DISPONIBLE', label: 'Disponibles' },
  { value: 'OCUPADO', label: 'Ocupados' },
];

// US-15: Operadores del Administrador, con el barrio a cargo. Paginado (RNF-08), con búsqueda y orden por columna.
// Todo va en la dirección (?pagina=2&q=olga&estado=OCUPADO): al recargar, el listado sigue igual.
// Las acciones por fila van en el menú "⋯": "Editar" (US-16) y "Cambiar contraseña" (US-17).
export function OperadoresPage() {
  const navigate = useNavigate();
  const url = useParametrosUrl();
  const pagina = url.numero('pagina', 1);
  const buscador = useBuscador(url);
  const orden = useOrden(url, CAMPOS_ORDEN, 'nombre-asc');
  const estadoUrl = url.texto('estado');
  // Solo valores conocidos: un ?estado=cualquiera se ignora
  const estado = ESTADOS.includes(estadoUrl as EstadoOperador) ? (estadoUrl as EstadoOperador) : undefined;

  const { data, error, isLoading, isPlaceholderData } = useOperadores({
    page: pagina,
    size: TAMANO_PAGINA,
    q: buscador.busqueda,
    estado,
    sort: orden.sort,
  });
  // Una página inexistente (?pagina=99) va a la última con datos
  usePaginaValida(url, pagina, data?.totalPages);

  const hayFiltros = buscador.busqueda !== '' || estado !== undefined;

  // US-16 y US-17: menú "⋯" de cada fila
  const menu = (operador: OperadorListado): MenuProps => ({
    items: [
      { key: 'editar', label: 'Editar' },
      // En la demo está desactivado para todos los Operadores (igual que BotonCambiarPassword)
      ...(ES_DEMO ? [] : [{ key: 'password', label: 'Cambiar contraseña' }]),
    ],
    onClick: ({ key }) => {
      const id = String(operador.id);
      if (key === 'editar') navigate(generatePath(PATHS.operadorEditar, { id }));
      if (key === 'password') navigate(generatePath(PATHS.operadorPassword, { id }));
    },
  });

  const columnas: TableColumnsType<OperadorListado> = [
    {
      title: 'Nombre y Apellido',
      key: 'nombre',
      width: 187,
      ellipsis: true,
      render: (_, o) => `${o.nombre} ${o.apellido}`,
    },
    // Los anchos suman 930 (scroll.x). El email es con lo que inician sesión: si no entra, baja de renglón en la @
    {
      title: 'Email',
      dataIndex: 'email',
      width: 191,
      render: (email: string) => {
        const [usuario, dominio] = email.split('@');
        return <span style={{ overflowWrap: 'anywhere' }}>{usuario}<wbr />@{dominio}</span>;
      },
    },
    { title: 'Teléfono', dataIndex: 'telefono', width: 138 },
    {
      title: 'Barrio',
      dataIndex: 'barrioNombre',
      width: 136,
      render: (barrio: string | null) => barrio ?? 'Sin barrio asignado',
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      width: ANCHO_COLUMNA_ESTADO,
      align: 'center',
      render: (valor: EstadoOperador) => <EstadoTag estado={valor} />,
    },
    {
      title: 'Acciones',
      key: 'acciones',
      width: 110,
      align: 'center',
      render: (_, o) => (
        <Dropdown menu={menu(o)} trigger={['click']}>
          <Button type="text" icon={<MoreOutlined />} aria-label="Acciones" />
        </Dropdown>
      ),
    },
  ];

  return (
    <Flex vertical gap={16}>
      <EncabezadoPagina
        titulo="Operadores"
        descripcion="Cuentas de los Operadores y el barrio que administra cada uno"
        style={{ marginBottom: 0 }}
        accion={<Button type="primary" onClick={() => navigate(PATHS.operadorNuevo)}>Crear Operador</Button>}
        filtros={
          <Flex gap={12} wrap>
            <Buscador buscador={buscador} etiqueta="Buscar Operador" detalle="por nombre o email" />
            <Select<EstadoOperador | 'TODOS'>
              aria-label="Filtrar por estado"
              value={estado ?? 'TODOS'}
              options={OPCIONES_ESTADO}
              onChange={(valor) => url.cambiar({ estado: valor === 'TODOS' ? null : valor, pagina: null })}
              style={{ width: 200 }}
            />
          </Flex>
        }
      />

      <div style={{ backgroundColor: palette.surface, borderRadius: 8 }}>
        <TablaResponsiva<OperadorListado>
          columnaTitulo="nombre"
          columnaAcciones="acciones"
          orden={orden}
          bordered
          className="tabla-redondeada"
          rowKey="id"
          columns={columnas}
          dataSource={data?.content ?? []}
          loading={isLoading || isPlaceholderData || buscador.pendiente}
          scroll={{ x: 930 }}
          pagination={false}
          locale={{
            // US-15 CA-5
            emptyText: (
              <EstadoVacio error={Boolean(error)} mensaje={<>
                {error
                  ? getErrorMessage(error)
                  : hayFiltros
                    ? 'No se encontraron resultados con los filtros aplicados'
                    : 'Todavía no hay Operadores creados'}
              </>} />
            ),
          }}
        />
      </div>

      <Flex justify="center">
        <Pagination
          current={pagina}
          pageSize={TAMANO_PAGINA}
          total={data?.totalElements ?? 0}
          showSizeChanger={false}
          hideOnSinglePage
          onChange={(page) => url.cambiar({ pagina: page })}
        />
      </Flex>
    </Flex>
  );
}
