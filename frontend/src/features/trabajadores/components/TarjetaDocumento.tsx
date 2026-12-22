import type { ReactNode } from 'react';
import { Button, Card, Flex, Typography } from 'antd';
import { DeleteOutlined, DownloadOutlined, FilePdfOutlined, SyncOutlined, UndoOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { palette } from '../../../app/theme';
import { EstadoTag, type Estado } from '../../../shared/components/EstadoTag';
import { TituloDocumento, type NombreDocumento } from './TituloDocumento';
import { yaVencio } from '../yaVencio';
import type { ApiSchema } from '../../../shared/api/types';

type DocumentoResponse = ApiSchema<'DocumentoResponse'>;

export interface TarjetaDocumentoProps {
  titulo: NombreDocumento;
  docOriginal?: DocumentoResponse;
  docNuevo?: { archivo: File; fecha: Dayjs } | null;
  eliminado: boolean;
  descargando?: boolean;
  /** Trabajador dado de baja: se puede ver y descargar, no cambiar */
  soloLectura?: boolean;
  onCargar: () => void;
  onBorrar: () => void;
  /** Descarga el documento guardado; uno elegido y sin guardar lo descarga la tarjeta, sin pasar por el servidor */
  onDescargar: () => void;
  /** Descarta el cambio sin guardar: vuelve a lo que está guardado */
  onDeshacer: () => void;
}

/**
 * Tarjeta compartida para gestión documental (ART y Seguro de Vida) (US-24, US-28).
 * Muestra el estado visual de la póliza, datos de vencimiento, descarga, renovación y eliminación.
 *
 * Elegir un archivo o borrar el que está no cambia nada hasta "Guardar cambios": mientras tanto el estado dice cómo va
 * a quedar y que está sin guardar.
 */
export function TarjetaDocumento({
  titulo,
  docOriginal,
  docNuevo,
  eliminado,
  descargando = false,
  soloLectura = false,
  onCargar,
  onBorrar,
  onDescargar,
  onDeshacer,
}: TarjetaDocumentoProps) {
  const borradoSinGuardar = eliminado && Boolean(docOriginal);
  const guardado = !docNuevo && !eliminado ? docOriginal : undefined;

  let estado: Estado = 'PENDIENTE_CARGA';
  if (docNuevo) estado = yaVencio(docNuevo.fecha) ? 'VENCIDO_SIN_GUARDAR' : 'VIGENTE_SIN_GUARDAR';
  else if (borradoSinGuardar) estado = 'BORRADO_SIN_GUARDAR';
  else if (guardado) estado = guardado.vencido ? 'VENCIDO' : 'VIGENTE';

  return (
    <Card size="small" style={{ marginBottom: 16, background: palette.tableHeader }}>
      <Flex vertical gap={8}>
        {/* En el celular no entran los dos en un renglón: el estado baja y el nombre no se parte */}
        <Flex justify="space-between" align="center" gap={8} wrap>
          <TituloDocumento nombre={titulo} />
          <EstadoTag estado={estado} />
        </Flex>

        {docNuevo && (
          <>
            <Datos archivo={docNuevo.archivo.name} vencimiento={docNuevo.fecha} />
            <Dato>Se carga al guardar los cambios.</Dato>
            <Flex gap={8} style={{ width: '100%', marginTop: 6 }} wrap="wrap">
              <Accion icon={<DownloadOutlined />} onClick={() => descargarElegido(docNuevo.archivo)}>Descargar</Accion>
              <Accion icon={<SyncOutlined />} onClick={onCargar}>Cambiar</Accion>
              <Accion icon={<DeleteOutlined />} danger onClick={onDeshacer}>Quitar</Accion>
            </Flex>
          </>
        )}

        {borradoSinGuardar && !docNuevo && (
          <>
            <Dato>Se borra al guardar los cambios.</Dato>
            <Flex gap={8} style={{ width: '100%', marginTop: 6 }} wrap="wrap">
              <Accion icon={<UndoOutlined />} onClick={onDeshacer}>No borrar</Accion>
              <Accion icon={<FilePdfOutlined />} onClick={onCargar}>Subir otro</Accion>
            </Flex>
          </>
        )}

        {guardado && (
          <>
            <Datos archivo={guardado.archivoNombre} vencimiento={dayjs(guardado.fechaVencimiento)} />
            <Flex gap={8} style={{ width: '100%', marginTop: 6 }} wrap="wrap">
              <Accion icon={<DownloadOutlined />} loading={descargando} onClick={onDescargar}>Descargar</Accion>
              <Accion icon={<SyncOutlined />} disabled={soloLectura} onClick={onCargar}>Renovar</Accion>
              <Accion icon={<DeleteOutlined />} danger disabled={soloLectura} onClick={onBorrar}>Borrar</Accion>
            </Flex>
          </>
        )}

        {estado === 'PENDIENTE_CARGA' && (
          <Button block className="btn-upload-input" icon={<FilePdfOutlined />} disabled={soloLectura} onClick={onCargar}>
            Subir archivo PDF
          </Button>
        )}
      </Flex>
    </Card>
  );
}

// Para comprobar que se eligió el archivo correcto antes de guardar
function descargarElegido(archivo: File) {
  const url = window.URL.createObjectURL(archivo);
  const link = document.createElement('a');
  link.href = url;
  link.download = archivo.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

function Datos({ archivo, vencimiento }: { archivo: string; vencimiento: Dayjs }) {
  return (
    <>
      <Dato>Archivo: {archivo}</Dato>
      <Dato>Vencimiento: {vencimiento.format('DD/MM/YYYY')}</Dato>
    </>
  );
}

function Dato({ children }: { children: ReactNode }) {
  return (
    <Typography.Text type="secondary" style={{ fontSize: 13, overflowWrap: 'anywhere' }}>
      {children}
    </Typography.Text>
  );
}

interface AccionProps {
  icon: ReactNode;
  children: ReactNode;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
}

function Accion(props: AccionProps) {
  return <Button size="small" style={{ flex: 1, minWidth: 90 }} {...props} />;
}
