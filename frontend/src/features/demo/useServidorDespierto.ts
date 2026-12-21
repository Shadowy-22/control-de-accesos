import { useQuery } from '@tanstack/react-query';
import { ES_DEMO } from '../../shared/lib/demo';
import { httpClient } from '../../shared/lib/httpClient';

/**
 * El servidor gratuito se apaga sin visitas y tarda un par de minutos en volver. Se le pregunta apenas se abre la
 * página, así empieza a despertarse antes de que alguien apriete un botón, y se insiste hasta que contesta.
 */
export function useServidorDespierto() {
  const { isSuccess, failureCount } = useQuery({
    queryKey: ['demo', 'salud'],
    queryFn: async () => {
      const { data } = await httpClient.get<{ estado?: string }>('/demo/salud', { timeout: 4_000 });
      // Mientras arranca, el hosting puede contestar con una página suya en vez de un error
      if (data.estado !== 'OK') throw new Error('El servidor todavía no arrancó');
      return true;
    },
    enabled: ES_DEMO,
    retry: true,
    retryDelay: 2_000,
    // Si dejó la pestaña abierta y vuelve más tarde, el servidor puede haberse apagado de nuevo
    refetchOnWindowFocus: true,
  });
  const despertando = failureCount > 0;
  return { despertando, despierto: isSuccess && !despertando };
}
