package ar.edu.grupo4.accesos.demo;

import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Las cuentas compartidas de los botones del login. Si un visitante deshabilita al Guardia o desactiva su barrio, nadie
 * más podría entrar con ese rol hasta el reinicio: por eso no se pueden modificar.
 */
class CuentasDemo {

    private static final String EMAILS =
        "('admin@seed.test', 'operador@seed.test', 'guardia@seed.test', 'empresa.demo@seed.test')";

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

    private boolean existe(String sql, long id) {
        return Boolean.TRUE.equals(jdbc.queryForObject(sql, Boolean.class, id));
    }
}
