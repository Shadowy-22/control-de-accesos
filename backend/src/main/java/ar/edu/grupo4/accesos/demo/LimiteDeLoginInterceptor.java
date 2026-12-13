package ar.edu.grupo4.accesos.demo;

import ar.edu.grupo4.accesos.common.exception.BusinessException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.servlet.HandlerInterceptor;

import java.time.Clock;

/**
 * Máximo de inicios de sesión por minuto, sumando los de todos. Las contraseñas de la demo son públicas, así que no hay
 * nada que adivinar: lo que se cuida es el servidor, porque comprobar una contraseña con bcrypt es lento a propósito y
 * un script podría ocupar toda la CPU de un hosting gratuito.
 *
 * Es un límite general y no por IP: detrás de dos proxies (Vercel y Render) la IP llega en un header que quien llama
 * puede inventar, y con eso se saltearía el límite.
 */
class LimiteDeLoginInterceptor implements HandlerInterceptor {

    private final int maximo;
    private final Clock reloj;

    private long minuto;
    private int cantidad;

    LimiteDeLoginInterceptor(int maximo, Clock reloj) {
        this.maximo = maximo;
        this.reloj = reloj;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!permitir()) {
            throw new BusinessException("DEMASIADOS_INTENTOS",
                "Hay muchos inicios de sesión en este momento. Probá de nuevo en un minuto.",
                HttpStatus.TOO_MANY_REQUESTS);
        }
        return true;
    }

    private synchronized boolean permitir() {
        long ahora = reloj.millis() / 60_000;
        if (ahora != minuto) {
            minuto = ahora;
            cantidad = 0;
        }
        cantidad++;
        return cantidad <= maximo;
    }
}
