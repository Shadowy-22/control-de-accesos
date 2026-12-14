package ar.edu.grupo4.accesos.demo;

import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Los datos que necesitan todos los visitantes y por eso no se pueden modificar:
 * - Las cuentas de los botones del login y su barrio: si alguien deshabilita al Guardia, nadie más podría entrar con ese
 *   rol hasta el reinicio.
 * - Los trabajadores con los DNI que sugiere la garita (GaritaPage.tsx) y su Empresa: si alguien los da de baja, la
 *   sugerencia quedaría mintiendo.
 */
class CuentasDemo {

    // Las de los botones y empresa@seed.test, la Empresa de los dos primeros DNI
    private static final String EMAILS = "('admin@seed.test', 'operador@seed.test', 'guardia@seed.test', "
        + "'empresa.demo@seed.test', 'empresa@seed.test')";
    private static final String DNIS = "('30444555', '30333444', '42000101')";

    private final JdbcTemplate jdbc;

    CuentasDemo(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    boolean esUsuario(long usuarioId) {
        return existe("SELECT EXISTS (SELECT 1 FROM usuario WHERE id = ? AND email IN " + EMAILS + ")", usuarioId);
    }

    boolean esPerfil(long perfilId) {
        return existe("SELECT EXISTS (SELECT 1 FROM perfil p JOIN usuario u ON u.id = p.usuario_id "
            + "WHERE p.id = ? AND u.email IN " + EMAILS + ")", perfilId);
    }

    /** El barrio del Operador de la demo, que es también el del Guardia. */
    boolean esBarrio(long barrioId) {
        return existe("SELECT EXISTS (SELECT 1 FROM barrio b JOIN usuario u ON u.id = b.operador_id "
            + "WHERE b.id = ? AND u.email IN " + EMAILS + ")", barrioId);
    }

    boolean esTrabajador(long trabajadorId) {
        return existe("SELECT EXISTS (SELECT 1 FROM trabajador WHERE id = ? AND dni IN " + DNIS + ")", trabajadorId);
    }

    private boolean existe(String sql, long id) {
        return Boolean.TRUE.equals(jdbc.queryForObject(sql, Boolean.class, id));
    }
}
