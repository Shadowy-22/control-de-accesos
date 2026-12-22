package ar.edu.grupo4.accesos.common.paging;

import ar.edu.grupo4.accesos.common.exception.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class OrdenListadoTest {

    private static final OrdenListado ORDEN = new OrdenListado(
        Map.of("nombre", List.of("LOWER(o.nombre)", "LOWER(o.apellido)"), "email", List.of("LOWER(u.email)")),
        Sort.Order.asc("nombre"), "o.id");

    @Test
    @DisplayName("Sin ?sort= usa el orden por defecto, con el id de desempate")
    void sinOrdenUsaElPorDefecto() {
        assertThat(ORDEN.sql(PageRequest.of(0, 10))).isEqualTo("LOWER(o.nombre) ASC, LOWER(o.apellido) ASC, o.id ASC");
    }

    @Test
    @DisplayName("Z-A es exactamente A-Z al revés: el desempate también se invierte")
    void descendenteInvierteTodasLasPartes() {
        Pageable pedido = PageRequest.of(0, 10, Sort.by("nombre").descending());

        assertThat(ORDEN.sql(pedido)).isEqualTo("LOWER(o.nombre) DESC, LOWER(o.apellido) DESC, o.id DESC");
    }

    @Test
    @DisplayName("Para Spring Data devuelve la misma página con el orden ya traducido a la consulta")
    void aplicarConservaLaPagina() {
        Pageable aplicado = ORDEN.aplicar(PageRequest.of(3, 20, Sort.by("email")));

        assertThat(aplicado.getPageNumber()).isEqualTo(3);
        assertThat(aplicado.getPageSize()).isEqualTo(20);
        assertThat(aplicado.getSort()).hasToString("(LOWER(u.email)): ASC,(o.id): ASC");
    }

    @Test
    @DisplayName("Un campo que no está declarado se rechaza: el texto del pedido nunca llega a la consulta")
    void campoNoDeclaradoSeRechaza() {
        Pageable pedido = PageRequest.of(0, 10, Sort.by("1; DROP TABLE usuario"));

        assertThatThrownBy(() -> ORDEN.sql(pedido)).isInstanceOf(BusinessException.class)
            .hasFieldOrPropertyWithValue("code", "ORDEN_INVALIDO");
        assertThatThrownBy(() -> ORDEN.aplicar(pedido)).isInstanceOf(BusinessException.class)
            .hasFieldOrPropertyWithValue("code", "ORDEN_INVALIDO");
    }
}
