package ar.edu.grupo4.accesos.demo;

import ar.edu.grupo4.accesos.common.storage.ArchivosSeedInicializador;
import lombok.RequiredArgsConstructor;
import org.flywaydb.core.Flyway;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.io.IOException;

/** Todas las noches deja la demo como recién instalada, sin lo que hayan cargado los visitantes. */
@Component
@Profile("demo")
@RequiredArgsConstructor
public class ReinicioNocturno {

    private final Flyway flyway;
    private final ArchivosSeedInicializador archivosSeed;

    @Scheduled(cron = "${app.demo.reinicio-cron}", zone = "${app.zona-horaria}")
    public void reiniciar() throws IOException {
        new DatosDemo(flyway).reiniciar();
        // Repone los PDF y las fotos de ejemplo que se hayan eliminado
        archivosSeed.run(null);
    }
}
