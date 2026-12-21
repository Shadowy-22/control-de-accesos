package ar.edu.grupo4.accesos.demo;

import ar.edu.grupo4.accesos.common.exception.BusinessException;
import org.springframework.http.HttpStatus;

import java.time.Clock;

/**
 * Deja pasar una cantidad de operaciones por minuto, sumando las de todos; después responde 429 hasta el minuto
 * siguiente.
 *
 * Es un límite general y no por IP: detrás de dos proxies (Vercel y Render) la IP llega en un header que quien llama
 * puede inventar, y con eso se saltearía el límite.
 */
class LimitePorMinuto {

    private final int maximo;
    private final Clock reloj;

    private long minuto;
    private int cantidad;

    LimitePorMinuto(int maximo, Clock reloj) {
        this.maximo = maximo;
        this.reloj = reloj;
    }

    void exigirLugar() {
        if (!hayLugar()) {
            throw new BusinessException("DEMASIADOS_INTENTOS",
                "Hay mucha actividad en este momento. Probá de nuevo en un minuto.", HttpStatus.TOO_MANY_REQUESTS);
        }
    }

    private synchronized boolean hayLugar() {
        long ahora = reloj.millis() / 60_000;
        if (ahora != minuto) {
            minuto = ahora;
            cantidad = 0;
        }
        cantidad++;
        return cantidad <= maximo;
    }
}
