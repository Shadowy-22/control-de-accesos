import { Alert, DatePicker, Flex } from 'antd';
import type { Dayjs } from 'dayjs';
import { usePantalla } from '../../../shared/hooks/usePantalla';
import { yaVencio } from '../yaVencio';

interface Props {
  value: Dayjs | null;
  onChange: (fecha: Dayjs | null) => void;
  autoFocus?: boolean;
}

/**
 * Fecha de vencimiento de la ART y del Seguro de Vida (US-24, US-28). El calendario mide unos 350 px de alto: las
 * ventanas que lo usan se ubican con ventanaConCalendario, para que entre también en una pantalla baja.
 * Una fecha pasada se acepta (el documento queda Vencido), pero se avisa.
 */
export function CampoVencimiento({ value, onChange, autoFocus = false }: Props) {
  const { esCelular } = usePantalla();
  return (
    <Flex vertical gap={12}>
      <DatePicker
        size="large"
        format="DD/MM/YYYY"
        placeholder="DD/MM/AAAA"
        aria-label="Fecha de vencimiento"
        value={value}
        onChange={onChange}
        style={{ width: '100%' }}
        autoFocus={autoFocus}
        // En una pantalla baja, los renglones van más juntos para que entre (index.css)
        classNames={{ popup: { root: 'calendario-vencimiento' } }}
        // En el celular la fecha se elige del calendario: si se pudiera escribir, el teclado lo taparía
        inputReadOnly={esCelular}
      />
      {value && yaVencio(value) && (
        <Alert type="warning" showIcon title="Esa fecha ya pasó: la póliza quedará vencida y no permitirá el ingreso." />
      )}
    </Flex>
  );
}
