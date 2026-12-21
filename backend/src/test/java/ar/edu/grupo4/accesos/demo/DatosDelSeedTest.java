package ar.edu.grupo4.accesos.demo;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * La demo repite datos que están en el seed (emails, DNI y el hash de la contraseña). Si alguien los cambia en un solo
 * lado, una cuenta queda sin proteger o los botones del login gastan del límite, sin dar error. Este test lo detecta.
 */
class DatosDelSeedTest {

    private static final Pattern ENTRE_COMILLAS = Pattern.compile("'([^']+)'");
    private static final Pattern HASH_BCRYPT = Pattern.compile("\\$2[aby]\\$\\d\\d\\$[./A-Za-z0-9]{53}");

    private static String seed;

    /** Todos los scripts del seed juntos, sin los comentarios: un email nombrado en un comentario no cuenta. */
    @BeforeAll
    static void leerSeed() throws IOException {
        StringBuilder texto = new StringBuilder();
        for (Resource script : new PathMatchingResourcePatternResolver().getResources("classpath:db/seed/*.sql")) {
            texto.append(script.getContentAsString(StandardCharsets.UTF_8)).append('\n');
        }
        seed = texto.toString().replaceAll("--.*", "");
    }

    @Test
    @DisplayName("Las cuentas protegidas existen en los datos de prueba")
    void emails() {
        assertThat(buscar(ENTRE_COMILLAS, seed)).containsAll(buscar(ENTRE_COMILLAS, CuentasDemo.EMAILS));
    }

    @Test
    @DisplayName("Los trabajadores protegidos existen en los datos de prueba")
    void dnis() {
        assertThat(buscar(ENTRE_COMILLAS, seed)).containsAll(buscar(ENTRE_COMILLAS, CuentasDemo.DNIS));
    }

    @Test
    @DisplayName("Todas las cuentas de prueba tienen el hash que reconoce DemoPasswordEncoder")
    void hash() {
        assertThat(buscar(HASH_BCRYPT, seed)).isNotEmpty().containsOnly(DemoPasswordEncoder.HASH_DEL_SEED);
    }

    private static List<String> buscar(Pattern patron, String texto) {
        return patron.matcher(texto).results()
            .map((MatchResult r) -> r.groupCount() == 0 ? r.group() : r.group(1))
            .toList();
    }
}
