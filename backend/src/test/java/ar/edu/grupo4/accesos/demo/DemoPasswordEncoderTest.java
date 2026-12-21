package ar.edu.grupo4.accesos.demo;

import ar.edu.grupo4.accesos.common.exception.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Clock;

import static ar.edu.grupo4.accesos.demo.DemoPasswordEncoder.HASH_DEL_SEED;
import static ar.edu.grupo4.accesos.demo.DemoPasswordEncoder.PASSWORD_PUBLICA;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DemoPasswordEncoderTest {

    private final PasswordEncoder bcrypt = new BCryptPasswordEncoder(4);

    private PasswordEncoder conLimite(int porMinuto) {
        return new DemoPasswordEncoder(bcrypt, new LimitePorMinuto(porMinuto, Clock.systemUTC()));
    }

    @Test
    @DisplayName("El hash escrito en la clase es de verdad el de la contraseña pública")
    void hashDelSeed() {
        assertThat(bcrypt.matches(PASSWORD_PUBLICA, HASH_DEL_SEED)).isTrue();
    }

    @Test
    @DisplayName("Con el límite agotado los botones siguen entrando y el resto espera")
    void losBotonesNoGastanDelLimite() {
        PasswordEncoder agotado = conLimite(0);

        assertThat(agotado.matches(PASSWORD_PUBLICA, HASH_DEL_SEED)).isTrue();

        assertThatThrownBy(() -> agotado.matches("otra", HASH_DEL_SEED)).isInstanceOf(BusinessException.class);
        assertThatThrownBy(() -> agotado.encode("Nueva1234")).isInstanceOf(BusinessException.class);
    }

    @Test
    @DisplayName("Las demás contraseñas se comprueban con bcrypt, como siempre")
    void elRestoUsaBcrypt() {
        PasswordEncoder encoder = conLimite(10);
        String hash = encoder.encode("Nueva1234");

        assertThat(encoder.matches("Nueva1234", hash)).isTrue();
        assertThat(encoder.matches(PASSWORD_PUBLICA, hash)).isFalse();
        assertThat(encoder.matches("otra", HASH_DEL_SEED)).isFalse();
    }
}
