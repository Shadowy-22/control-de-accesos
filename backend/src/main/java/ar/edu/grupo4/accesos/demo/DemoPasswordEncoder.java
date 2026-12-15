package ar.edu.grupo4.accesos.demo;

import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Cuida la CPU del servidor. Bcrypt es lento a propósito, y un script que pruebe contraseñas o cree cuentas sin parar
 * podría ocupar toda la de un hosting gratuito. Por eso hay un máximo por minuto entre todos.
 *
 * Los botones del login no gastan de ese máximo: la contraseña de las cuentas de prueba ya es pública (está en el seed
 * del repositorio), así que se reconoce comparando textos, sin bcrypt. Aunque alguien agote el límite, los demás
 * visitantes siguen entrando.
 */
class DemoPasswordEncoder implements PasswordEncoder {

    static final String PASSWORD_PUBLICA = "Prueba123";
    // El hash con el que el seed carga todas sus cuentas
    static final String HASH_DEL_SEED = "$2a$10$p5r72fnKScsMFwcSBC5ILOwGeEo2byCvzm0fMI73oT6VEugMlDHWq";

    private final PasswordEncoder bcrypt;
    private final LimitePorMinuto limite;

    DemoPasswordEncoder(PasswordEncoder bcrypt, LimitePorMinuto limite) {
        this.bcrypt = bcrypt;
        this.limite = limite;
    }

    @Override
    public boolean matches(CharSequence password, String hash) {
        if (HASH_DEL_SEED.equals(hash) && PASSWORD_PUBLICA.contentEquals(password)) {
            return true;
        }
        limite.exigirLugar();
        return bcrypt.matches(password, hash);
    }

    @Override
    public String encode(CharSequence password) {
        limite.exigirLugar();
        return bcrypt.encode(password);
    }
}
