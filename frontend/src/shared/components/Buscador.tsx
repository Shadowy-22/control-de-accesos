import { Input } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { palette } from '../../app/theme';
import type { useBuscador } from '../hooks/useBuscador';

interface Props {
  buscador: ReturnType<typeof useBuscador>;
  /** Qué se busca: "Buscar barrio" */
  etiqueta: string;
  /** Por qué datos busca, para los lectores de pantalla: "por nombre o email" */
  detalle?: string;
}

/** Campo de búsqueda de un listado, igual en todas las pantallas (la lógica está en useBuscador). */
export function Buscador({ buscador, etiqueta, detalle }: Props) {
  return (
    <Input
      {...buscador.campo}
      maxLength={100}
      allowClear
      placeholder={`${etiqueta}...`}
      aria-label={detalle ? `${etiqueta} ${detalle}` : etiqueta}
      prefix={<SearchOutlined style={{ color: palette.textSecondary }} />}
      style={{ flex: '1 1 220px', maxWidth: 360 }}
    />
  );
}
