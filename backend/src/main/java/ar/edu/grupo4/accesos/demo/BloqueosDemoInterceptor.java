package ar.edu.grupo4.accesos.demo;

import ar.edu.grupo4.accesos.common.exception.BusinessException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.util.NumberUtils;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;

import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.function.LongPredicate;

/**
 * Lo que no se puede hacer en la demo. Corre después de Spring Security (el pedido ya pasó el control de sesión) y antes
 * del Controller, así que un pedido bloqueado no llega a tocar nada.
 *
 * Compara con la ruta del Controller que Spring ya eligió ("/api/guardias/{id}") y no con la dirección escrita: si no,
 * se podría saltear un bloqueo escribiendo lo mismo codificado ("/api/guardias/%31").
 */
class BloqueosDemoInterceptor implements HandlerInterceptor {

    static final String CERRAR_SESION = "POST /api/auth/logout";

    private static final String CUENTA_COMPARTIDA =
        "Esta cuenta es parte de la demo y la comparten todos: no se puede modificar. Probá con otra del listado.";
    private static final String BARRIO_COMPARTIDO =
        "Este barrio es parte de la demo y lo comparten todos: no se puede modificar. Probá con otro del listado.";
    private static final String TRABAJADOR_DE_EJEMPLO =
        "Este trabajador es uno de los ejemplos de la garita: no se puede modificar. Probá con otro del listado.";

    /** Para qué ids se bloquea y el mensaje que ve el usuario. */
    private record Bloqueo(LongPredicate ids, String mensaje) { }

    private final Map<String, Bloqueo> bloqueos;

    BloqueosDemoInterceptor(CuentasDemo cuentas) {
        LongPredicate todos = id -> true;
        Bloqueo archivos = new Bloqueo(todos,
            "Eliminar archivos está desactivado en la demo: no se pueden volver a subir.");
        Bloqueo recupero = new Bloqueo(todos, "Recuperar la contraseña está desactivado en la demo.");
        bloqueos = Map.ofEntries(
            Map.entry("POST /api/auth/registro", new Bloqueo(todos,
                "El registro está desactivado en la demo. Entrá con una de las cuentas de prueba.")),
            Map.entry("POST /api/auth/recupero", recupero),
            Map.entry("POST /api/auth/recupero/validar", recupero),
            Map.entry("POST /api/auth/recupero/restablecer", recupero),
            Map.entry("POST /api/auth/cambiar-contrasena", new Bloqueo(todos,
                "Cambiar la contraseña está desactivado en la demo: la cuenta la comparten todos.")),
            Map.entry("PUT /api/operadores/{id}/password", new Bloqueo(todos,
                "Cambiar contraseñas está desactivado en la demo.")),
            Map.entry("PUT /api/guardias/{id}", new Bloqueo(cuentas::esUsuario, CUENTA_COMPARTIDA)),
            Map.entry("PUT /api/guardias/{id}/estado", new Bloqueo(cuentas::esUsuario, CUENTA_COMPARTIDA)),
            Map.entry("PUT /api/operadores/{id}", new Bloqueo(cuentas::esUsuario, CUENTA_COMPARTIDA)),
            Map.entry("POST /api/perfiles/{id}/suspender", new Bloqueo(cuentas::esPerfil, CUENTA_COMPARTIDA)),
            Map.entry("POST /api/barrio/perfiles/{id}/deshabilitar", new Bloqueo(cuentas::esPerfil, CUENTA_COMPARTIDA)),
            Map.entry("PUT /api/barrios/{id}", new Bloqueo(cuentas::esBarrio, BARRIO_COMPARTIDO)),
            Map.entry("PUT /api/barrios/{id}/estado", new Bloqueo(cuentas::esBarrio, BARRIO_COMPARTIDO)),
            Map.entry("PUT /api/barrios/{id}/operador/reemplazo", new Bloqueo(cuentas::esBarrio, BARRIO_COMPARTIDO)),
            Map.entry("PUT /api/trabajadores/{id}", new Bloqueo(cuentas::esTrabajador, TRABAJADOR_DE_EJEMPLO)),
            Map.entry("POST /api/trabajadores/{id}/baja", new Bloqueo(cuentas::esTrabajador, TRABAJADOR_DE_EJEMPLO)),
            Map.entry("DELETE /api/trabajadores/{id}/foto", archivos),
            Map.entry("DELETE /api/trabajadores/{id}/documentos/{tipo}", archivos),
            Map.entry("DELETE /api/monotributista/perfil/foto", archivos),
            Map.entry("DELETE /api/monotributista/perfil/documentos/{tipo}", archivos)
        );
    }

    /** Las acciones con reglas, para que un test compruebe que existen en los Controllers. */
    Set<String> acciones() {
        return bloqueos.keySet();
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String operacion = request.getMethod() + " " + request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);

        // Cerrar sesión normalmente cierra todas las sesiones de la cuenta (US-05). Acá la cuenta es compartida: echaría
        // a los demás visitantes. Se responde lo mismo sin tocar la base y el navegador descarta su token.
        if (CERRAR_SESION.equals(operacion)) {
            response.setStatus(HttpServletResponse.SC_NO_CONTENT);
            return false;
        }

        // Cualquier subida de archivos: los demás visitantes verían lo que alguien suba
        String tipo = request.getContentType();
        if (tipo != null && tipo.toLowerCase(Locale.ROOT).startsWith("multipart/")) {
            throw noDisponible("Subir archivos está desactivado en la demo.");
        }

        Bloqueo bloqueo = bloqueos.get(operacion);
        if (bloqueo != null && bloqueo.ids().test(id(request))) {
            throw noDisponible(bloqueo.mensaje());
        }
        return true;
    }

    // Con el mismo conversor que usa Spring para el @PathVariable, así los dos leen siempre el mismo número.
    // Sin {id} en la ruta, o con algo que no es un número: -1 no es el id de nada y sigue el camino de siempre.
    private static long id(HttpServletRequest request) {
        Object variables = request.getAttribute(HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE);
        if (variables instanceof Map<?, ?> mapa && mapa.get("id") instanceof String id) {
            try {
                return NumberUtils.parseNumber(id, Long.class);
            } catch (NumberFormatException e) {
                return -1;
            }
        }
        return -1;
    }

    private static BusinessException noDisponible(String mensaje) {
        return new BusinessException("NO_DISPONIBLE_EN_DEMO", mensaje, HttpStatus.FORBIDDEN);
    }
}
