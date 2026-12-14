package ar.edu.grupo4.accesos.demo;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationInfo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.Comparator;
import java.util.Optional;

/**
 * Vuelve la base de la demo a los datos de prueba: borra todo y aplica de nuevo las migraciones y el seed.
 * De paso los vencimientos quedan al día, porque el seed los calcula a partir de la fecha en que se carga.
 *
 * Seguro contra un error de configuración: si la base tiene tablas pero no los datos de prueba, es una base real y no
 * se borra nunca, aunque alguien active el perfil demo por equivocación.
 */
class DatosDemo {

    private static final Logger log = LoggerFactory.getLogger(DatosDemo.class);

    private final Flyway flyway;

    DatosDemo(Flyway flyway) {
        this.flyway = flyway;
    }

    /** Base nueva: carga los datos. Datos de un día anterior: los reinicia. Datos de hoy: los deja como están. */
    void prepararAlArrancar(LocalDate hoy) {
        MigrationInfo[] aplicadas = flyway.info().applied();
        if (aplicadas.length == 0) {
            flyway.migrate();
            return;
        }
        exigirDatosDePrueba(aplicadas);
        if (fechaDeCarga(aplicadas).map(carga -> carga.isBefore(hoy)).orElse(true)) {
            reiniciar();
        } else {
            flyway.migrate();
        }
    }

    /** Si la base está vacía (un reinicio anterior se cortó después de borrar) solo carga: así se repara solo. */
    void reiniciar() {
        MigrationInfo[] aplicadas = flyway.info().applied();
        if (aplicadas.length > 0) {
            exigirDatosDePrueba(aplicadas);
            flyway.clean();
        }
        flyway.migrate();
        log.info("Demo: datos reiniciados");
    }

    private static void exigirDatosDePrueba(MigrationInfo[] aplicadas) {
        boolean tieneSeed = Arrays.stream(aplicadas)
            .anyMatch(m -> m.getDescription() != null && m.getDescription().startsWith("seed"));
        if (!tieneSeed) {
            throw new IllegalStateException("El perfil demo borra los datos todas las noches y esta base no tiene los "
                + "datos de prueba: parece una base real. Usar una base vacía para la demo.");
        }
    }

    // Cuándo se aplicó la primera migración: es la última vez que se reinició la base
    private static Optional<LocalDate> fechaDeCarga(MigrationInfo[] aplicadas) {
        return Arrays.stream(aplicadas)
            .map(MigrationInfo::getInstalledOn)
            .filter(fecha -> fecha != null)
            .min(Comparator.naturalOrder())
            .map(fecha -> fecha.toInstant().atZone(ZoneId.systemDefault()).toLocalDate());
    }
}
