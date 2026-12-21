package ar.edu.grupo4.accesos.demo;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.context.annotation.ClassPathScanningCandidateComponentProvider;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.core.type.filter.AnnotationTypeFilter;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import java.lang.reflect.Method;
import java.util.HashSet;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

/**
 * Los bloqueos buscan la ruta escrita como texto: si alguien la cambia en el Controller, el bloqueo deja de funcionar
 * sin dar error. Este test lo detecta comparando con los Controllers reales.
 */
class RutasBloqueadasTest {

    @Test
    @DisplayName("Cada acción bloqueada existe en un Controller")
    void lasRutasExisten() throws Exception {
        BloqueosDemoInterceptor interceptor = new BloqueosDemoInterceptor(mock(CuentasDemo.class));

        assertThat(accionesDeLosControllers())
            .containsAll(interceptor.acciones())
            .contains(BloqueosDemoInterceptor.CERRAR_SESION);
    }

    // Todas las acciones de la app, escritas como en el mapa de bloqueos: "PUT /api/guardias/{id}"
    private static Set<String> accionesDeLosControllers() throws ClassNotFoundException {
        var buscador = new ClassPathScanningCandidateComponentProvider(false);
        buscador.addIncludeFilter(new AnnotationTypeFilter(RestController.class));

        Set<String> acciones = new HashSet<>();
        for (BeanDefinition encontrado : buscador.findCandidateComponents("ar.edu.grupo4.accesos")) {
            Class<?> controller = Class.forName(encontrado.getBeanClassName());
            // Los Controllers falsos de otros tests están dentro de la clase del test y no cuentan
            if (controller.isMemberClass()) {
                continue;
            }
            RequestMapping base = AnnotatedElementUtils.findMergedAnnotation(controller, RequestMapping.class);
            for (Method metodo : controller.getDeclaredMethods()) {
                RequestMapping propia = AnnotatedElementUtils.findMergedAnnotation(metodo, RequestMapping.class);
                if (propia != null) {
                    agregar(acciones, base, propia);
                }
            }
        }
        return acciones;
    }

    private static void agregar(Set<String> acciones, RequestMapping base, RequestMapping propia) {
        for (RequestMethod verbo : propia.method()) {
            for (String inicio : rutas(base)) {
                for (String fin : rutas(propia)) {
                    acciones.add(verbo + " " + inicio + fin);
                }
            }
        }
    }

    // Sin ruta propia (@PutMapping a secas, o un Controller sin @RequestMapping) no agrega nada al texto
    private static String[] rutas(RequestMapping anotacion) {
        return anotacion == null || anotacion.path().length == 0 ? new String[] {""} : anotacion.path();
    }
}
