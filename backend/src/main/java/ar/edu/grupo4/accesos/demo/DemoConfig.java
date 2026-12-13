package ar.edu.grupo4.accesos.demo;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.flyway.autoconfigure.FlywayMigrationStrategy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.time.Clock;
import java.time.LocalDate;

/** Conecta las piezas del modo demo: los bloqueos, el límite de inicios de sesión y el reinicio de los datos. */
@Configuration
@Profile("demo")
@EnableScheduling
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

    @Bean
    WebMvcConfigurer bloqueosDeLaDemo(JdbcTemplate jdbc, @Value("${app.demo.logins-por-minuto}") int loginsPorMinuto) {
        return new WebMvcConfigurer() {
            @Override
            public void addInterceptors(InterceptorRegistry registry) {
                registry.addInterceptor(new LimiteDeLoginInterceptor(loginsPorMinuto, Clock.systemUTC()))
                    .addPathPatterns("/api/auth/login");
                registry.addInterceptor(new BloqueosDemoInterceptor(new CuentasDemo(jdbc)))
                    .addPathPatterns("/api/**");
            }
        };
    }
}
