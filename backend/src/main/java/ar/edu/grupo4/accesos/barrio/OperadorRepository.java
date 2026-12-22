package ar.edu.grupo4.accesos.barrio;

import ar.edu.grupo4.accesos.common.paging.OrdenListado;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Map;


public interface OperadorRepository extends JpaRepository<Operador, Long> {

    /** Operador con su email (está en usuario), para las listas del Administrador. */
    interface OperadorConEmail {
        Long getId();

        String getNombre();

        String getApellido();

        String getEmail();

        String getTelefono();
    }

    /** US-15: Operador con su email y el barrio que tiene a cargo (null si está disponible). */
    interface OperadorListado extends OperadorConEmail {
        Long getBarrioId();

        String getBarrioNombre();
    }

    // Partes de la consulta del listado, compartidas con la de conteo para que paginen sobre las mismas filas.
    // El texto se compara en minúsculas y sin tildes ("ines" encuentra a "Inés", "nunez" a "Núñez"): TRANSLATE cambia
    // las vocales con tilde y la ñ, y el texto buscado llega igual de normalizado desde OperadorService. Se usa
    // TRANSLATE para no depender de la extensión unaccent de PostgreSQL.
    String LISTADO_DESDE = """
        FROM operador o
        JOIN usuario u ON u.id = o.usuario_id
        LEFT JOIN barrio b ON b.operador_id = o.usuario_id
        WHERE (CAST(:estado AS text) IS NULL
               OR (CAST(:estado AS text) = 'DISPONIBLE' AND b.id IS NULL)
               OR (CAST(:estado AS text) = 'OCUPADO' AND b.id IS NOT NULL))
          AND (CAST(:q AS text) IS NULL
               OR TRANSLATE(LOWER(o.nombre), 'áéíóúüñàèìòù', 'aeiouunaeiou') LIKE CONCAT('%', CAST(:q AS text), '%')
               OR TRANSLATE(LOWER(o.apellido), 'áéíóúüñàèìòù', 'aeiouunaeiou') LIKE CONCAT('%', CAST(:q AS text), '%')
               OR TRANSLATE(LOWER(CONCAT(o.nombre, ' ', o.apellido)), 'áéíóúüñàèìòù', 'aeiouunaeiou') LIKE CONCAT('%', CAST(:q AS text), '%')
               OR TRANSLATE(LOWER(CONCAT(o.apellido, ' ', o.nombre)), 'áéíóúüñàèìòù', 'aeiouunaeiou') LIKE CONCAT('%', CAST(:q AS text), '%')
               OR LOWER(u.email) LIKE CONCAT('%', CAST(:q AS text), '%'))
        """;

    /** Campos de ?sort= del listado. El nombre ordena como se ve en la pantalla: "Nombre Apellido". */
    OrdenListado ORDEN_LISTADO = new OrdenListado(
        Map.of(
            "nombre", List.of("LOWER(o.nombre)", "LOWER(o.apellido)"),
            "email", List.of("LOWER(u.email)"),
            "barrio", List.of("LOWER(b.nombre)")),
        Sort.Order.asc("nombre"), "o.usuario_id");

    /**
     * US-15: listado paginado de Operadores para el Administrador, con el barrio a cargo, filtrado por estado
     * (DISPONIBLE: sin barrio; OCUPADO: con barrio) y por un texto que se busca en nombre, apellido o email, sin
     * distinguir mayúsculas ni tildes.
     * El texto llega con los comodines de LIKE ya escapados (la barra invertida es el escape por defecto de
     * PostgreSQL). El orden viaja en el Pageable (ORDEN_LISTADO): por defecto alfabético, con el id de desempate
     * para que la paginación no repita ni saltee filas (RNF-08).
     */
    @Query(nativeQuery = true,
        value = """
            SELECT o.usuario_id AS "id", o.nombre AS "nombre", o.apellido AS "apellido", u.email AS "email",
                   o.telefono AS "telefono", b.id AS "barrioId", b.nombre AS "barrioNombre"
            """ + LISTADO_DESDE,
        countQuery = "SELECT COUNT(*) " + LISTADO_DESDE)
    Page<OperadorListado> listarConFiltros(@Param("estado") String estado, @Param("q") String q, Pageable pageable);

    /** Operadores con su email, por id de usuario, en una sola consulta. */
    @Query("""
        select o.usuarioId as id, o.nombre as nombre, o.apellido as apellido, u.email as email, o.telefono as telefono
        from Operador o join Usuario u on u.id = o.usuarioId
        where o.usuarioId in :ids
        """)
    List<OperadorConEmail> buscarConEmail(@Param("ids") Collection<Long> ids);
}
