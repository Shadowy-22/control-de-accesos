import { DatePicker, Flex } from 'antd';
import type { Dayjs } from 'dayjs';
import { usePantalla } from '../../../shared/hooks/usePantalla';

export type Rango = [Dayjs | null, Dayjs | null] | null;

interface Props {
  value: Rango;
  onChange: (rango: Rango) => void;
}

/**
 * Filtro "Desde / Hasta" de los historiales. En tablet y escritorio, un solo campo con dos meses a la vista. En el
 * celular los dos meses no entran (el primero quedaba fuera de la pantalla): van dos campos, con un mes cada uno.
 */
export function RangoFechas({ value, onChange }: Props) {
  const { esCelular } = usePantalla();
  const [desde, hasta] = value ?? [null, null];

  if (!esCelular) {
    return (
      <DatePicker.RangePicker
        value={value}
        onChange={(fechas) => onChange(fechas)}
        format="DD/MM/YYYY"
        placeholder={['Desde', 'Hasta']}
        style={{ width: 260 }}
      />
    );
  }

  // inputReadOnly: la fecha se elige del calendario; si se pudiera escribir, el teclado lo taparía
  const comun = { format: 'DD/MM/YYYY', inputReadOnly: true, style: { flex: 1, minWidth: 0 } };
  return (
    <Flex gap={8}>
      <DatePicker
        {...comun}
        placeholder="Desde"
        aria-label="Desde"
        value={desde}
        onChange={(fecha) => onChange([fecha, hasta])}
        disabledDate={(dia) => hasta !== null && dia.isAfter(hasta, 'day')}
      />
      <DatePicker
        {...comun}
        placeholder="Hasta"
        aria-label="Hasta"
        value={hasta}
        onChange={(fecha) => onChange([desde, fecha])}
        disabledDate={(dia) => desde !== null && dia.isBefore(desde, 'day')}
      />
    </Flex>
  );
}
