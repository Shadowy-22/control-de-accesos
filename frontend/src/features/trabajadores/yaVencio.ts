import dayjs, { type Dayjs } from 'dayjs';

/** Una póliza vale hasta el día de su vencimiento inclusive, igual que en el backend. */
export function yaVencio(vencimiento: Dayjs) {
  return vencimiento.isBefore(dayjs().startOf('day'));
}
