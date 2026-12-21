package ar.edu.grupo4.accesos.demo;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.flyway.autoconfigure.FlywayMigrationStrategy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.resilience.annotation.EnableResilientMethods;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.time.Clock;
import java.time.LocalDate;

/** Conecta las piezas del modo demo: los bloqueos, el límite de contraseñas por minuto y el reinicio de los datos. */
@Configuration
@Profile("demo")
@EnableScheduling
@EnableResilientMethods // Permite usar @Retryable (ReinicioNocturno)
public class DemoConfig {

    /**
     * Al arrancar, antes de que se use la base: si los datos son de un día anterior se reinician. Hace falta además
     * del reinicio nocturno porque un hosting gratuito puede tener la app apagada a esa hora.
     * Es static para que Spring pueda crearlo antes que el resto (Flyway corre antes que JPA y JdbcTemplate).
     */
    @Bean
    static FlywayMigrationStrategy reinicioAlArrancar() {
        return flyway -> new DatosDemo(flyway).prepararAlArrancar(LocalDate.now());
    }

    /** Reemplaza al PasswordEncoder de SecurityConfig, que sigue haciendo el bcrypt por dentro. */
    @Bean
    @Primary
    PasswordEncoder demoPasswordEncoder(@Qualifier("passwordEncoder") PasswordEncoder bcrypt,
                                        @Value("${app.demo.contrasenas-por-minuto}") int porMinuto) {
        return new DemoPasswordEncoder(bcrypt, new LimitePorMinuto(porMinuto, Clock.systemUTC()));
    }

    /**
     * SaludController se consulta sin sesión. Tiene su propia cadena de filtros, en vez de estar en las rutas públicas
     * de SecurityConfig, porque la ruta solo existe en la demo: así sin el perfil demo no queda nada de ella.
     * Se revisa antes que la de SecurityConfig (HIGHEST_PRECEDENCE) y solo se aplica a esta ruta (securityMatcher).
     */
    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    SecurityFilterChain saludSinSesion(HttpSecurity http) throws Exception {
        return http.securityMatcher(SaludController.RUTA)
            .sessionManagement(sesion -> sesion.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
            .build();
    }

    @Bean
    WebMvcConfigurer bloqueosDeLaDemo(JdbcTemplate jdbc) {
        return new WebMvcConfigurer() {
            @Override
            public void addInterceptors(InterceptorRegistry registry) {
                registry.addInterceptor(new BloqueosDemoInterceptor(new CuentasDemo(jdbc)))
                    .addPathPatterns("/api/**");
            }
        };
    }
}
