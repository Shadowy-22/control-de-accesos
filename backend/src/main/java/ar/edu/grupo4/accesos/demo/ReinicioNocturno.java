package ar.edu.grupo4.accesos.demo;

import ar.edu.grupo4.accesos.common.storage.ArchivosSeedInicializador;
import lombok.RequiredArgsConstructor;
import org.flywaydb.core.Flyway;
import org.springframework.context.annotation.Profile;
import org.springframework.resilience.annotation.Retryable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Todas las noches deja la demo como recién instalada, sin lo que hayan cargado los visitantes.
 *
 * Si falla (por ejemplo, la base gratuita se cortó) vuelve a probar al minuto, a los 5, a los 25 y a los 60: si quedara
 * a medias, nadie podría entrar hasta la noche siguiente.
 */
@Component
@Profile("demo")
@RequiredArgsConstructor
public class ReinicioNocturno {

    private final Flyway flyway;
    private final ArchivosSeedInicializador archivosSeed;

    @Retryable(maxRetries = 4, delay = 60_000, multiplier = 5, maxDelay = 3_600_000)
    @Scheduled(cron = "${app.demo.reinicio-cron}", zone = "${app.zona-horaria}")
    public void reiniciar() throws IOException {
        new DatosDemo(flyway).reiniciar();
        // Repone los PDF y las fotos de ejemplo que se hayan eliminado
        archivosSeed.run(null);
    }
}
