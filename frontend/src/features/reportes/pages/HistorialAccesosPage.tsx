import { useState } from 'react';
import { Button, Card, Flex, Input, Modal, Pagination, Typography } from 'antd';
import type { TableColumnsType } from 'antd';
import { SearchOutlined, ClearOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { ANCHO_COLUMNA_ESTADO, EstadoTag } from '../../../shared/components/EstadoTag';
import { getErrorMessage } from '../../../shared/lib/apiError';
import { NombreBarrioOperador } from '../../barrios/components/NombreBarrioOperador';
import { useHistorialAccesos, type FiltrosHistorial, type MovimientoHistorial } from '../api/movimientos';
import { SelectorEntidad } from '../components/SelectorEntidad';
import { RangoFechas, type Rango } from '../components/RangoFechas';
import { palette } from '../../../app/theme';
import { EstadoVacio } from '../../../shared/components/EstadoVacio';
import { TablaResponsiva } from '../../../shared/components/TablaResponsiva';
import { EncabezadoPagina } from '../../../shared/components/EncabezadoPagina';
import { useOrden, type CampoOrden } from '../../../shared/hooks/useOrden';
import { useParametrosUrl, usePaginaValida } from '../../../shared/hooks/useParametrosUrl';
import { useAncho } from '../../../shared/hooks/useAncho';
import { usePantalla } from '../../../shared/hooks/usePantalla';

const CAMPOS_ORDEN: CampoOrden[] = [
  { campo: 'fechaHora', etiqueta: 'Fecha y hora', tipo: 'fecha' },
  { campo: 'trabajador', etiqueta: 'Trabajador' },
  { campo: 'dni', columna: 'trabajadorDni', etiqueta: 'DNI', tipo: 'numero' },
  { campo: 'entidad', columna: 'entidadNombre', etiqueta: 'Empresa/Monotributista' },
];

// Fecha AAAA-MM-DD de la dirección; cualquier otra cosa se toma como "sin filtro"
const fechaValida = (valor: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(valor) && dayjs(valor).format('YYYY-MM-DD') === valor ? valor : undefined;

/**
 * US-36: Consultar el historial de accesos del barrio (Operador).
 * Filtros por rango de fechas, DNI y Empresa/Monotributista.
 * Paginado; del más reciente al más antiguo, salvo que se elija otro orden.
 * Adaptado a responsive (T-07) con EncabezadoPagina, TablaResponsiva y filtros en la URL.
 */
export function HistorialAccesosPage() {
  const url = useParametrosUrl();
  // En el celular cada filtro ocupa su renglón entero y los botones van abajo, a todo el ancho
  const { esCelular } = usePantalla();
  // Lo que ocupan los filtros en una sola fila: fechas 260 + DNI 160 + barrio 220, los botones (~196 con Limpiar)
  // y 16 entre cada uno. Si no entra, los botones bajan a su fila y se estiran, como en el celular.
  const [refFiltros, anchoFiltros] = useAncho<HTMLDivElement>();
  const botonesAbajo = esCelular || (anchoFiltros !== null && anchoFiltros < 260 + 160 + 220 + 196 + 16 * 3);
  const pagina = url.numero('pagina', 1);
  const tamano = 10;
  const orden = useOrden(url, CAMPOS_ORDEN, 'fechaHora-desc');

  // Filtros desde la URL para persistencia al recargar o volver. Un valor escrito a mano que no es válido
  // (fecha mal formada, DNI con letras, entidad que no es un número) se ignora, como en los demás listados.
  const desdeUrl = fechaValida(url.texto('desde'));
  const hastaUrl = fechaValida(url.texto('hasta'));
  const dniUrl = /^\d{1,10}$/.test(url.texto('dni')) ? url.texto('dni') : undefined;
  const perfilIdNumero = url.numero('perfilId', 0);
  const perfilIdUrl = perfilIdNumero > 0 ? perfilIdNumero : undefined;

  // Estados locales para los inputs antes de hacer clic en "Filtrar"
  const [rangoFechas, setRangoFechas] = useState<Rango>(
    desdeUrl || hastaUrl ? [desdeUrl ? dayjs(desdeUrl) : null, hastaUrl ? dayjs(hastaUrl) : null] : null,
  );
  const [dniInput, setDniInput] = useState(dniUrl ?? '');
  const [perfilIdInput, setPerfilIdInput] = useState<number | undefined>(perfilIdUrl);

  const filtrosAplicados: FiltrosHistorial = {
    desde: desdeUrl,
    hasta: hastaUrl,
    dni: dniUrl,
    perfilId: perfilIdUrl,
  };

  // Modal para ver motivo de egreso automático
  const [motivoModal, setMotivoModal] = useState<string | null>(null);

  const { data, isLoading, error } = useHistorialAccesos(pagina, tamano, { ...filtrosAplicados, sort: orden.sort });

  usePaginaValida(url, pagina, data?.totalPages);

  const hayFiltrosActivos = Boolean(desdeUrl || hastaUrl || dniUrl || perfilIdUrl);

  const onFiltrar = () => {
    url.cambiar({
      desde: rangoFechas?.[0] ? rangoFechas[0].format('YYYY-MM-DD') : null,
      hasta: rangoFechas?.[1] ? rangoFechas[1].format('YYYY-MM-DD') : null,
      dni: dniInput.trim() ? dniInput.trim() : null,
      perfilId: perfilIdInput ?? null,
      pagina: null, // vuelve a la página 1
    });
  };

  const onLimpiar = () => {
    setRangoFechas(null);
    setDniInput('');
    setPerfilIdInput(undefined);
    url.cambiar({
      desde: null,
      hasta: null,
      dni: null,
      perfilId: null,
      pagina: null,
    });
  };

  const columnas: TableColumnsType<MovimientoHistorial> = [
    {
      title: 'Fecha y Hora',
      dataIndex: 'fechaHora',
      width: 160,
      align: 'center',
      // En una sola línea: fecha y hora se leen juntas
      render: (fecha: string) => <span style={{ whiteSpace: 'nowrap' }}>{dayjs(fecha).format('DD/MM/YYYY HH:mm')}</span>,
    },
    {
      title: 'Tipo',
      dataIndex: 'tipo',
      // El mismo tag que el resto de los listados (mismo tamaño en todas las tablas)
      width: ANCHO_COLUMNA_ESTADO,
      align: 'center',
      render: (tipo: string) => <EstadoTag estado={tipo as 'INGRESO' | 'EGRESO'} />,
    },
    {
      title: 'Trabajador',
      key: 'trabajador',
      render: (_, m) => `${m.trabajadorNombre} ${m.trabajadorApellido}`,
    },
    {
      title: 'DNI',
      dataIndex: 'trabajadorDni',
      width: 110,
      align: 'center',
    },
    {
      // Nombre de la columna como en la US. Con espacios, así puede bajar de renglón si no entra
      title: 'Empresa / Monotributista',
      dataIndex: 'entidadNombre',
    },
    {
      // El egreso que registró el sistema y no la garita (ej. al desactivar el barrio): tiene un motivo
      title: 'Egreso automático',
      key: 'motivo',
      width: 120,
      align: 'center',
      render: (_, m) => {
        if (!m.motivo) return '—';
        return (
          <Button size="small" onClick={() => setMotivoModal(m.motivo)} aria-label="Ver motivo del egreso automático">
            Ver motivo
          </Button>
        );
      },
    },
  ];

  return (
    // Mismo ancho que los demás listados (sin un máximo propio)
    <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
      <NombreBarrioOperador />
      <EncabezadoPagina
        titulo="Historial de accesos"
        descripcion="Registro cronológico de ingresos y egresos de trabajadores en el barrio"
        filtros={
          <Card
            size="small"
            style={{ width: '100%', borderRadius: 8, backgroundColor: palette.surface, borderColor: palette.borderSoft }}
          >
            <Flex ref={refFiltros} wrap="wrap" gap={16} align="flex-end">
              <Flex vertical gap={4} style={{ width: esCelular ? '100%' : undefined }}>
                <Typography.Text style={{ fontSize: 13, color: palette.textSecondary, fontWeight: 500 }}>
                  Rango de fechas
                </Typography.Text>
                <RangoFechas value={rangoFechas} onChange={setRangoFechas} />
              </Flex>

              <Flex vertical gap={4} style={{ width: esCelular ? '100%' : undefined }}>
                <Typography.Text style={{ fontSize: 13, color: palette.textSecondary, fontWeight: 500 }}>
                  DNI
                </Typography.Text>
                <Input
                  placeholder="Buscar por DNI..."
                  value={dniInput}
                  onChange={(e) => setDniInput(e.target.value.replace(/\D/g, ''))}
                  onPressEnter={onFiltrar}
                  maxLength={10}
                  style={{ width: esCelular ? '100%' : 160 }}
                />
              </Flex>

              <Flex vertical gap={4} style={{ width: esCelular ? '100%' : undefined }}>
                <Typography.Text style={{ fontSize: 13, color: palette.textSecondary, fontWeight: 500 }}>
                  Empresa / Monotributista
                </Typography.Text>
                <SelectorEntidad value={perfilIdInput} onChange={setPerfilIdInput} ancho={esCelular ? '100%' : 220} />
              </Flex>

              <Flex gap={8} style={botonesAbajo ? { width: '100%' } : { marginLeft: 'auto' }}>
                {hayFiltrosActivos && (
                  <Button icon={<ClearOutlined />} onClick={onLimpiar} style={botonesAbajo ? { flex: 1 } : undefined}>
                    Limpiar
                  </Button>
                )}
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={onFiltrar}
                  style={botonesAbajo ? { flex: 1 } : undefined}
                >
                  Filtrar
                </Button>
              </Flex>
            </Flex>
          </Card>
        }
      />

      {/* Tabla de Movimientos Responsiva */}
      <div style={{ backgroundColor: palette.surface, boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)', borderRadius: 8 }}>
        <TablaResponsiva<MovimientoHistorial>
          columnaTitulo="trabajador"
          orden={orden}
          bordered
          className="tabla-redondeada"
          rowKey="id"
          columns={columnas}
          dataSource={data?.content ?? []}
          loading={isLoading}
          scroll={{ x: 920 }}
          locale={{
            emptyText: (
              <EstadoVacio error={Boolean(error)} mensaje={<>
                {error
                  ? getErrorMessage(error)
                  : hayFiltrosActivos
                    ? 'No se encontraron resultados con los filtros aplicados' // US-36 CA-3, igual que los otros listados
                    : 'Actualmente no existen Ingresos ni Egresos registrados al Barrio Privado'}
              </>} />
            ),
          }}
          pagination={false}
        />
      </div>

      <Flex justify="center" style={{ marginTop: 'auto', paddingTop: 20, paddingBottom: 8 }}>
        <Pagination
          current={pagina}
          pageSize={tamano}
          total={data?.totalElements ?? 0}
          showSizeChanger={false}
          hideOnSinglePage
          onChange={(p) => url.cambiar({ pagina: p })}
        />
      </Flex>

      {/* Modal para ver el motivo de egreso automático */}
      <Modal
        title="Motivo del egreso automático"
        open={Boolean(motivoModal)}
        onCancel={() => setMotivoModal(null)}
        footer={[
          <Button key="cerrar" type="primary" onClick={() => setMotivoModal(null)}>
            Entendido
          </Button>,
        ]}
      >
        <Typography.Paragraph style={{ fontSize: 15, marginTop: 16 }}>
          {motivoModal}
        </Typography.Paragraph>
      </Modal>
    </div>
  );
}
