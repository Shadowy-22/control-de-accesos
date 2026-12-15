package ar.edu.grupo4.accesos.demo;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * "Estoy despierto". Lo consulta la pantalla de inicio, porque un servidor gratuito se apaga sin visitas y tarda en
 * volver, y el servicio que lo visita cada tanto para que no se apague. No usa la base a propósito: si la usara, la
 * base gratuita tampoco se apagaría nunca y se gastarían sus horas del mes.
 */
@RestController
@Profile("demo")
public class SaludController {

    static final String RUTA = "/api/demo/salud";

    record Salud(String estado) { }

    @GetMapping(RUTA)
    Salud salud() {
        return new Salud("OK");
    }
}
