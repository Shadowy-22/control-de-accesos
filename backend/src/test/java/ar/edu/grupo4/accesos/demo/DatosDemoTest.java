package ar.edu.grupo4.accesos.demo;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationInfo;
import org.flywaydb.core.api.MigrationInfoService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InOrder;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class DatosDemoTest {

    private static final LocalDate HOY = LocalDate.of(2026, 12, 13);

    private final Flyway flyway = mock(Flyway.class);
    private final MigrationInfoService info = mock(MigrationInfoService.class);
    private final DatosDemo datos = new DatosDemo(flyway);

    @BeforeEach
    void setUp() {
        when(flyway.info()).thenReturn(info);
    }

    private static MigrationInfo migracion(String descripcion, LocalDate aplicada) {
        MigrationInfo migracion = mock(MigrationInfo.class);
        when(migracion.getDescription()).thenReturn(descripcion);
        when(migracion.getInstalledOn())
            .thenReturn(Date.from(aplicada.atTime(12, 0).atZone(ZoneId.systemDefault()).toInstant()));
        return migracion;
    }

    private void baseCon(MigrationInfo... aplicadas) {
        when(info.applied()).thenReturn(aplicadas);
    }

    @Test
    @DisplayName("Base vacía: carga los datos sin borrar nada")
    void baseVacia() {
        baseCon();

        datos.prepararAlArrancar(HOY);

        verify(flyway).migrate();
        verify(flyway, never()).clean();
    }

    @Test
    @DisplayName("Datos de hoy: quedan como están")
    void datosDeHoy() {
        baseCon(migracion("tablas", HOY), migracion("seed base camino feliz", HOY));

        datos.prepararAlArrancar(HOY);

        verify(flyway, never()).clean();
    }

    @Test
    @DisplayName("Datos de un día anterior: borra y vuelve a cargar, en ese orden")
    void datosDeAyer() {
        baseCon(migracion("tablas", HOY.minusDays(1)), migracion("seed base camino feliz", HOY.minusDays(1)));

        datos.prepararAlArrancar(HOY);

        InOrder orden = inOrder(flyway);
        orden.verify(flyway).clean();
        orden.verify(flyway).migrate();
    }

    @Test
    @DisplayName("Un reinicio anterior se cortó y dejó la base vacía: el siguiente carga los datos")
    void reinicioConLaBaseVacia() {
        baseCon();

        datos.reiniciar();

        verify(flyway).migrate();
        verify(flyway, never()).clean();
    }

    @Test
    @DisplayName("Una base sin los datos de prueba es una base real: no se borra nunca")
    void baseReal() {
        baseCon(migracion("tablas", HOY.minusDays(1)));

        assertThatThrownBy(() -> datos.prepararAlArrancar(HOY)).isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(datos::reiniciar).isInstanceOf(IllegalStateException.class);

        verify(flyway, never()).clean();
        verify(flyway, never()).migrate();
    }
}
