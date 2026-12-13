package ar.edu.grupo4.accesos.demo;

import ar.edu.grupo4.accesos.common.exception.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.time.Clock;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class LimiteDeLoginInterceptorTest {

    private final Clock reloj = mock(Clock.class);
    private final LimiteDeLoginInterceptor limite = new LimiteDeLoginInterceptor(2, reloj);

    private boolean intentar() {
        return limite.preHandle(null, null, null);
    }

    @Test
    @DisplayName("Pasado el máximo del minuto responde 429, y al minuto siguiente se puede volver a entrar")
    void limitaPorMinuto() {
        when(reloj.millis()).thenReturn(600_000L);
        assertThat(intentar()).isTrue();
        assertThat(intentar()).isTrue();
        assertThatThrownBy(this::intentar)
            .isInstanceOfSatisfying(BusinessException.class, e -> {
                assertThat(e.getStatus()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
                assertThat(e.getCode()).isEqualTo("DEMASIADOS_INTENTOS");
            });

        when(reloj.millis()).thenReturn(660_000L);
        assertThat(intentar()).isTrue();
    }
}
