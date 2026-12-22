package ar.edu.grupo4.accesos.guardia;

import ar.edu.grupo4.accesos.common.paging.OrdenListado;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface GuardiaRepository extends JpaRepository<Guardia, Long> {

    /** Campos de ?sort= del listado. El nombre ordena como se ve en la pantalla: "Nombre Apellido". */
    OrdenListado ORDEN_LISTADO = new OrdenListado(
        Map.of(
            "nombre", List.of("LOWER(g.nombre)", "LOWER(g.apellido)"),
            "email", List.of("LOWER(u.email)")),
        Sort.Order.asc("nombre"), "g.usuarioId");

    // Compartido con la consulta de conteo. "Gómez Gabi" y "Gabi Gómez" encuentran a la misma persona.
    String LISTADO_DESDE = """
        from Guardia g join Usuario u on u.id = g.usuarioId
        where g.barrioId = :barrioId
          and (:q is null or :q = '' or cast(function('translate', lower(concat(
                 g.nombre, ' ', g.apellido, ' ', g.nombre, ' ', u.email)),
                 'áéíóúüñàèìòù', 'aeiouunaeiou') as String) like concat('%', :q, '%') escape '\\')
        """;

    /**
     * US-32: Guardias del barrio, paginados (RNF-08) y con el buscador por nombre, apellido o email. El texto llega
     * normalizado desde el Service (TextoBusqueda) y el orden viaja en el Pageable (ORDEN_LISTADO).
     */
    @Query(value = "select g " + LISTADO_DESDE, countQuery = "select count(g) " + LISTADO_DESDE)
    Page<Guardia> listarDelBarrio(@Param("barrioId") Long barrioId, @Param("q") String q, Pageable pageable);

    /** Filtra por barrio: un Guardia de otro barrio no aparece y se responde 404 (US-42). */
    Optional<Guardia> findByUsuarioIdAndBarrioId(Long usuarioId, Long barrioId);
}
