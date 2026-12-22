package ar.edu.grupo4.accesos.common.paging;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

class TextoBusquedaTest {

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "   "})
    @DisplayName("Sin texto no se filtra")
    void sinTextoDevuelveNull(String q) {
        assertThat(TextoBusqueda.normalizar(q)).isNull();
    }

    @Test
    @DisplayName("Ignora mayúsculas, tildes y espacios de los costados")
    void normalizaElTexto() {
        assertThat(TextoBusqueda.normalizar("  Inés Núñez ")).isEqualTo("ines nunez");
    }

    @Test
    @DisplayName("Los comodines de LIKE se buscan como texto")
    void escapaLosComodines() {
        assertThat(TextoBusqueda.normalizar("50%_a\\b")).isEqualTo("50\\%\\_a\\\\b");
    }
}
