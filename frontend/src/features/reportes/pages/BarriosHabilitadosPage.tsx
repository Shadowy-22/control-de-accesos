import { Button, Flex, Pagination, Typography } from 'antd';
import type { TableColumnsType } from 'antd';
import { HistoryOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { palette } from '../../../app/theme';
import { PATHS } from '../../../routes/paths';
import { useCurrentUser } from '../../auth/api/useCurrentUser';
import { useMiPerfilMonotributista } from '../../monotributista/api/perfil';
import { RecuadroEstadoDocumental } from '../../monotributista/components/RecuadroEstadoDocumental';
import { EncabezadoPagina } from '../../../shared/components/EncabezadoPagina';
import { Buscador } from '../../../shared/components/Buscador';
import { useBuscador } from '../../../shared/hooks/useBuscador';
import { useOrden, type CampoOrden } from '../../../shared/hooks/useOrden';
import { EstadoVacio } from '../../../shared/components/EstadoVacio';
import { TablaResponsiva } from '../../../shared/components/TablaResponsiva';
import { usePaginaValida, useParametrosUrl } from '../../../shared/hooks/useParametrosUrl';
import { getErrorMessage } from '../../../shared/lib/apiError';
import { textoUbicacion } from '../../ubicaciones/api/ubicaciones';
import { useMisBarriosHabilitados, type BarrioHabilitado } from '../api/barriosHabilitados';

const TAMANO_PAGINA = 10;

const CAMPOS_ORDEN: CampoOrden[] = [
  { campo: 'nombre', etiqueta: 'Barrio' },
  { campo: 'localidad', columna: 'ubicacion', etiqueta: 'Localidad' },
  { campo: 'direccion', etiqueta: 'Dirección' },
];

/**
 * US-30: barrios privados activos en los que la Empresa o el Monotributista autenticado
 * está habilitado para operar (RI-03). Pantalla compartida para ambos roles.
 */
export function BarriosHabilitadosPage() {
  const url = useParametrosUrl();
  const pagina = url.numero('pagina', 1);
  const navigate = useNavigate();
  // El historial del Monotributista solo filtra por fecha (US-46): para él no hay atajo por barrio
  const esEmpresa = Boolean(useCurrentUser()?.roles.includes('EMPRESA'));
  // CA-4: el Monotributista ve su estado documental junto a sus barrios (el mismo dato de Datos personales)
  const { data: perfilMono } = useMiPerfilMonotributista(!esEmpresa);

  const buscador = useBuscador(url);
  const orden = useOrden(url, CAMPOS_ORDEN, 'nombre-asc');
  const { data, isLoading, isPlaceholderData, isError, error } = useMisBarriosHabilitados(pagina, TAMANO_PAGINA, {
    q: buscador.busqueda,
    sort: orden.sort,
  });
  usePaginaValida(url, pagina, data?.totalPages);

  const columnas: TableColumnsType<BarrioHabilitado> = [
    {
      title: 'Barrio',
      dataIndex: 'nombre',
      key: 'nombre',
      width: esEmpresa ? 180 : 210,
      ellipsis: true,
    },
    {
      title: 'Localidad',
      key: 'ubicacion',
      width: esEmpresa ? 160 : 215,
      render: (_, barrio) =>
        textoUbicacion(barrio.provincia, barrio.localidad) ?? (
          <Typography.Text type="secondary">Sin cargar</Typography.Text>
        ),
    },
    {
      title: 'Dirección',
      dataIndex: 'direccion',
      key: 'direccion',
      width: esEmpresa ? 150 : 215,
      ellipsis: true,
    },
    // Atajo al historial de la Empresa (US-31) ya filtrado por este barrio
    ...(esEmpresa
      ? ([
          {
            title: 'Accesos',
            key: 'accesos',
            width: 150,
            align: 'center',
            render: (_: unknown, barrio: BarrioHabilitado) => (
              <Button
                size="small"
                icon={<HistoryOutlined />}
                onClick={() => navigate(`${PATHS.historialPropio}?barrioId=${barrio.id}`)}
              >
                Ver accesos
              </Button>
            ),
          },
        ] as TableColumnsType<BarrioHabilitado>)
      : []),
  ];

  return (
    <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
      <EncabezadoPagina
        titulo="Barrios habilitados"
        descripcion={
          esEmpresa
            ? 'Barrios que autorizaron a tu empresa a ingresar con sus trabajadores'
            : 'Barrios que te autorizaron a ingresar'
        }
        filtros={<Buscador buscador={buscador} etiqueta="Buscar barrio" detalle="por nombre, localidad o dirección" />}
        accion={perfilMono && <RecuadroEstadoDocumental estado={perfilMono.estadoDocumental} />}
      />

      <div
        style={{
          backgroundColor: palette.surface,
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
          borderRadius: 8,
        }}
      >
        <TablaResponsiva<BarrioHabilitado>
          columnaTitulo="nombre"
          orden={orden}
          bordered
          className="tabla-redondeada"
          rowKey="id"
          tableLayout="fixed"
          // Todas las columnas con ancho y la suma como scroll.x: si no entra, se ve en tarjetas (sin barra lateral).
          // La de Accesos tiene que alcanzar para el botón entero, si no lo corta y empuja la tabla.
          // 640 y no más: ver en TablaResponsiva por qué un mínimo entre ~665 y ~850 alterna tabla y tarjetas.
          scroll={{ x: 640 }}
          columns={columnas}
          dataSource={data?.content ?? []}
          loading={isLoading || isPlaceholderData || buscador.pendiente}
          pagination={false}
          locale={{
            emptyText: (
              <EstadoVacio
                error={isError}
                mensaje={
                  isError
                    ? getErrorMessage(error)
                    : buscador.busqueda
                      ? 'No se encontraron resultados con los filtros aplicados'
                      : 'Todavía no tenés barrios privados habilitados. El Operador de cada barrio es quien te habilita.'
                }
              />
            ),
          }}
        />
      </div>

      <Flex justify="center" style={{ marginTop: 'auto', paddingTop: 20, paddingBottom: 8 }}>
        <Pagination
          current={pagina}
          pageSize={TAMANO_PAGINA}
          total={data?.totalElements ?? 0}
          showSizeChanger={false}
          hideOnSinglePage
          onChange={(p) => url.cambiar({ pagina: p === 1 ? null : p })}
        />
      </Flex>
    </div>
  );
}
