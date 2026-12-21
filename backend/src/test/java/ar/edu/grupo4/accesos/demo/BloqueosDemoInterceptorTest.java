package ar.edu.grupo4.accesos.demo;

import ar.edu.grupo4.accesos.common.exception.GlobalExceptionHandler;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class BloqueosDemoInterceptorTest {

    private static final long DE_LA_DEMO = 10;
    private static final long OTRO = 99;

    private final Controlador controlador = new Controlador();
    private MockMvc mockMvc;

    /** Las mismas rutas que los Controllers reales; anota si el pedido llegó. */
    @RestController
    static class Controlador {
        private boolean llego;

        @PostMapping({"/api/auth/registro", "/api/auth/recupero", "/api/auth/recupero/validar",
            "/api/auth/recupero/restablecer", "/api/auth/cambiar-contrasena", "/api/auth/logout",
            "/api/garita/ingreso", "/api/trabajadores/1/foto"})
        void sinId() {
            llego = true;
        }

        @PutMapping({"/api/operadores/{id}/password", "/api/guardias/{id}", "/api/guardias/{id}/estado",
            "/api/barrios/{id}/estado", "/api/barrios/{id}/operador/reemplazo", "/api/barrios/{id}",
            "/api/operadores/{id}", "/api/trabajadores/{id}"})
        void modificar(@PathVariable Long id) {
            llego = true;
        }

        @PostMapping({"/api/perfiles/{id}/suspender", "/api/barrio/perfiles/{id}/deshabilitar",
            "/api/barrio/perfiles/{id}/habilitar", "/api/trabajadores/{id}/baja"})
        void accion(@PathVariable Long id) {
            llego = true;
        }

        @DeleteMapping({"/api/trabajadores/{id}/foto", "/api/trabajadores/{id}/documentos/{tipo}",
            "/api/monotributista/perfil/foto", "/api/monotributista/perfil/documentos/{tipo}"})
        void eliminarArchivo() {
            llego = true;
        }
    }

    @BeforeEach
    void setUp() {
        CuentasDemo cuentas = mock(CuentasDemo.class);
        when(cuentas.esUsuario(DE_LA_DEMO)).thenReturn(true);
        when(cuentas.esPerfil(DE_LA_DEMO)).thenReturn(true);
        when(cuentas.esBarrio(DE_LA_DEMO)).thenReturn(true);
        when(cuentas.esTrabajador(DE_LA_DEMO)).thenReturn(true);
        mockMvc = MockMvcBuilders.standaloneSetup(controlador)
            .addInterceptors(new BloqueosDemoInterceptor(cuentas))
            .setControllerAdvice(new GlobalExceptionHandler())
            .build();
    }

    private ResultActions enviar(String metodo, String ruta) throws Exception {
        return mockMvc.perform(request(HttpMethod.valueOf(metodo), URI.create(ruta))
            .contentType(MediaType.APPLICATION_JSON).content("{}"));
    }

    private void esperarBloqueado(ResultActions respuesta) throws Exception {
        respuesta.andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("NO_DISPONIBLE_EN_DEMO"));
        assertThat(controlador.llego).isFalse();
    }

    @ParameterizedTest
    @DisplayName("Registro, recupero, cambios de contraseña y eliminar archivos están bloqueados para todos")
    @CsvSource({
        "POST, /api/auth/registro",
        "POST, /api/auth/recupero",
        "POST, /api/auth/recupero/validar",
        "POST, /api/auth/recupero/restablecer",
        "POST, /api/auth/cambiar-contrasena",
        "PUT, /api/operadores/99/password",
        "DELETE, /api/trabajadores/99/foto",
        "DELETE, /api/trabajadores/99/documentos/ART",
        "DELETE, /api/monotributista/perfil/foto",
        "DELETE, /api/monotributista/perfil/documentos/ART",
    })
    void bloqueadoParaTodos(String metodo, String ruta) throws Exception {
        esperarBloqueado(enviar(metodo, ruta));
    }

    @ParameterizedTest
    @DisplayName("Las cuentas compartidas, su barrio y los trabajadores de ejemplo no se pueden modificar; el resto sí")
    @CsvSource({
        "PUT, /api/guardias/%d",
        "PUT, /api/guardias/%d/estado",
        "PUT, /api/operadores/%d",
        "POST, /api/perfiles/%d/suspender",
        "POST, /api/barrio/perfiles/%d/deshabilitar",
        "PUT, /api/barrios/%d",
        "PUT, /api/barrios/%d/estado",
        "PUT, /api/barrios/%d/operador/reemplazo",
        "PUT, /api/trabajadores/%d",
        "POST, /api/trabajadores/%d/baja",
    })
    void bloqueadoSoloParaLasCuentasDeLaDemo(String metodo, String ruta) throws Exception {
        esperarBloqueado(enviar(metodo, ruta.formatted(DE_LA_DEMO)));

        enviar(metodo, ruta.formatted(OTRO)).andExpect(status().isOk());
        assertThat(controlador.llego).isTrue();
    }

    @ParameterizedTest
    @DisplayName("Escribir la dirección de otra forma no saltea el bloqueo")
    @CsvSource({
        "PUT, /api/guardias/%31%30",
        "PUT, /api/guardias/010",
        "PUT, /api/guardias/+10",
        "PUT, /api/guardias/0xA",
        "PUT, /api/guardias/%2010",
        "POST, /api/auth/cambiar%2Dcontrasena",
    })
    void bloqueadoAunqueLaDireccionVengaCodificada(String metodo, String ruta) throws Exception {
        esperarBloqueado(enviar(metodo, ruta));
    }

    @Test
    @DisplayName("No se pueden subir archivos")
    void subirArchivos() throws Exception {
        esperarBloqueado(mockMvc.perform(multipart("/api/trabajadores/1/foto").file("archivo", new byte[] {1})));
    }

    @Test
    @DisplayName("Cerrar sesión responde 204 sin cerrar las sesiones de los demás")
    void cerrarSesionNoLlegaAlController() throws Exception {
        enviar("POST", "/api/auth/logout").andExpect(status().isNoContent());

        assertThat(controlador.llego).isFalse();
    }

    @ParameterizedTest
    @DisplayName("El uso normal del sistema no cambia")
    @CsvSource({"POST, /api/garita/ingreso", "POST, /api/barrio/perfiles/10/habilitar"})
    void elRestoFunciona(String metodo, String ruta) throws Exception {
        enviar(metodo, ruta).andExpect(status().isOk());

        assertThat(controlador.llego).isTrue();
    }
}
