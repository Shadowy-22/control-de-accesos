package ar.edu.grupo4.accesos.common.paging;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.JpaSort;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Orden de un listado: cómo se traduce cada campo de ?sort=campo,asc|desc a la consulta. Se declara al lado de la
 * consulta, porque usa sus alias:
 *
 *     OrdenListado ORDEN = new OrdenListado(
 *         Map.of("nombre", List.of("LOWER(o.nombre)", "LOWER(o.apellido)"), "email", List.of("LOWER(u.email)")),
 *         Sort.Order.asc("nombre"), "o.usuario_id");
 *
 * El texto que llega a la consulta es siempre el declarado acá, nunca el del pedido: un campo que no está en la lista
 * se rechaza (OrdenPermitido) y así ?sort= no puede inyectar SQL.
 *
 * @param columnas   campo de ?sort= -> expresiones de la consulta por las que ordena
 * @param porDefecto orden si el pedido no trae ?sort=
 * @param desempate  columna única (el id) que se agrega al final: sin ella, dos filas iguales pueden cambiar de
 *                   página entre una consulta y otra (RNF-08)
 */
public record OrdenListado(Map<String, List<String>> columnas, Sort.Order porDefecto, String desempate) {

    /** Para las consultas de Spring Data (@Query, JPQL o nativa sin ORDER BY): la misma página, con el orden traducido. */
    public Pageable aplicar(Pageable pageable) {
        Sort orden = Sort.unsorted();
        for (Sort.Order parte : partes(pageable)) {
            // Entre paréntesis: así Spring Data la toma como una expresión. Sin ellos, en las consultas nativas le agrega
            // el alias adelante a una columna suelta ("o.usuario_id" -> "o.o.usuario_id") y la consulta falla
            orden = orden.and(JpaSort.unsafe(parte.getDirection(), "(" + parte.getProperty() + ")"));
        }
        return PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), orden);
    }

    /** Para las consultas con JdbcTemplate: lo que va después de ORDER BY. */
    public String sql(Pageable pageable) {
        return String.join(", ", partes(pageable).stream()
            .map(parte -> parte.getProperty() + " " + parte.getDirection().name())
            .toList());
    }

    // Una parte por expresión, y al final el desempate en el mismo sentido: Z-A es exactamente A-Z al revés
    private List<Sort.Order> partes(Pageable pageable) {
        Sort pedido = OrdenPermitido.validar(pageable, columnas.keySet()).getSortOr(Sort.by(porDefecto));
        List<Sort.Order> partes = new ArrayList<>();
        for (Sort.Order orden : pedido) {
            for (String expresion : columnas.get(orden.getProperty())) {
                partes.add(new Sort.Order(orden.getDirection(), expresion));
            }
        }
        partes.add(new Sort.Order(partes.get(0).getDirection(), desempate));
        return partes;
    }
}
