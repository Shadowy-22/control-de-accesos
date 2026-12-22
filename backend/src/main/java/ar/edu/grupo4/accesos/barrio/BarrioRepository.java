package ar.edu.grupo4.accesos.barrio;

import ar.edu.grupo4.accesos.common.paging.OrdenListado;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface BarrioRepository extends JpaRepository<Barrio, Long> {

    /** Si el Operador ya tiene a cargo algún barrio (un Operador tiene un solo barrio, RN-10). */
    boolean existsByOperadorId(Long operadorId);

    /** Si ya hay un barrio con ese nombre en esa localidad (T-11), sin distinguir mayúsculas. */
    boolean existsByNombreIgnoreCaseAndLocalidadId(String nombre, String localidadId);

    /** Lo mismo, pero ignorando al propio barrio (para modificarlo sin chocar consigo mismo). */
    boolean existsByNombreIgnoreCaseAndLocalidadIdAndIdNot(String nombre, String localidadId, Long id);

    // Provincia y localidad se muestran juntas ("Buenos Aires, Baradero"): también se ordena por las dos
    List<String> ORDEN_LOCALIDAD = List.of("LOWER(p.nombre)", "LOWER(l.nombre)");

    /** Campos de ?sort= del listado del Administrador. */
    OrdenListado ORDEN_LISTADO = new OrdenListado(
        Map.of(
            "nombre", List.of("LOWER(b.nombre)"),
            "localidad", ORDEN_LOCALIDAD,
            "direccion", List.of("LOWER(b.direccion)"),
            "operador", List.of("LOWER(o.nombre)", "LOWER(o.apellido)")),
        Sort.Order.asc("nombre"), "b.id");

    /** Campos de ?sort= de "Barrios habilitados" (US-30). */
    OrdenListado ORDEN_HABILITADOS = new OrdenListado(
        Map.of(
            "nombre", List.of("LOWER(b.nombre)"),
            "localidad", ORDEN_LOCALIDAD,
            "direccion", List.of("LOWER(b.direccion)")),
        Sort.Order.asc("nombre"), "b.id");

    // Filtros de cada listado, compartidos con su consulta de conteo. El texto se busca en todos los datos que muestra
    // la fila, sin distinguir mayúsculas ni tildes: el buscado llega normalizado desde el Service (TextoBusqueda).
    // "or :q = ''" le dice a Hibernate que el parámetro es texto: sin eso, un null falla en PostgreSQL.
    String FILTRO_LISTADO = """
        where (:estado is null or b.estado = :estado)
          and (:sinOperador = false or b.operadorId is null)
          and (:q is null or :q = '' or cast(function('translate', lower(concat(
                 b.nombre, ' ', coalesce(l.nombre, ''), ' ', coalesce(p.nombre, ''), ' ', b.direccion, ' ',
                 coalesce(o.nombre, ''), ' ', coalesce(o.apellido, ''), ' ', coalesce(u.email, ''))),
                 'áéíóúüñàèìòù', 'aeiouunaeiou') as String) like concat('%', :q, '%') escape '\\')
        """;

    String FILTRO_POR_IDS = """
        where b.id in :ids and b.estado = :estado
          and (:q is null or :q = '' or cast(function('translate', lower(concat(
                 b.nombre, ' ', coalesce(l.nombre, ''), ' ', coalesce(p.nombre, ''), ' ', b.direccion)),
                 'áéíóúüñàèìòù', 'aeiouunaeiou') as String) like concat('%', :q, '%') escape '\\')
        """;

    /**
     * US-10 y US-45: listado paginado (RNF-08) con el selector de estado y el buscador. Sin estado, todos; con
     * sinOperador, solo los que no tienen Operador. El orden viaja en el Pageable (ORDEN_LISTADO).
     */
    @Query(value = """
        select b from Barrio b
        left join fetch b.localidad l
        left join fetch l.provincia p
        left join Operador o on o.usuarioId = b.operadorId
        left join Usuario u on u.id = b.operadorId
        """ + FILTRO_LISTADO,
        countQuery = """
        select count(b) from Barrio b
        left join b.localidad l
        left join l.provincia p
        left join Operador o on o.usuarioId = b.operadorId
        left join Usuario u on u.id = b.operadorId
        """ + FILTRO_LISTADO)
    Page<Barrio> listarConFiltro(@Param("estado") EstadoBarrio estado, @Param("sinOperador") boolean sinOperador,
                                 @Param("q") String q, Pageable pageable);

    /** US-45: trae el barrio bloqueándolo, así dos Administradores no lo asignan a la vez. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Barrio b where b.id = :id")
    Optional<Barrio> findByIdForUpdate(@Param("id") Long id);

    /**
     * US-30: barrios con ese estado dentro de los ids indicados, paginados, con el buscador y con localidad y provincia
     * cargadas en la misma consulta. El orden viaja en el Pageable (ORDEN_HABILITADOS).
     */
    @Query(value = """
        select b from Barrio b
        left join fetch b.localidad l
        left join fetch l.provincia p
        """ + FILTRO_POR_IDS,
        countQuery = """
        select count(b) from Barrio b
        left join b.localidad l
        left join l.provincia p
        """ + FILTRO_POR_IDS)
    Page<Barrio> listarPorIds(@Param("ids") Collection<Long> ids, @Param("estado") EstadoBarrio estado,
                              @Param("q") String q, Pageable pageable);
}
