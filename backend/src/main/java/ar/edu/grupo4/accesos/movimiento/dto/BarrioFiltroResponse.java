package ar.edu.grupo4.accesos.movimiento.dto;

/**
 * Barrio para el dropdown de filtro en el historial propio de la Empresa (US-31).
 * Barrios donde la empresa está habilitada o tuvo algún acceso. Con activo y habilitado, la pantalla aclara por qué un
 * barrio del filtro no aparece en "Barrios habilitados" (US-30), que solo muestra los activos con habilitación vigente.
 */
public record BarrioFiltroResponse(
        Long id,
        String nombre,
        boolean activo,
        boolean habilitado
) {
}
