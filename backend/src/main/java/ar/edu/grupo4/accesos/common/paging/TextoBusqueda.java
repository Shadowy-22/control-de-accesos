package ar.edu.grupo4.accesos.common.paging;

import java.text.Normalizer;
import java.util.Locale;

/** Texto de los buscadores (?q=), listo para comparar con LIKE en la consulta. */
public final class TextoBusqueda {

    private TextoBusqueda() {
    }

    /**
     * En minúsculas y sin tildes, igual que el TRANSLATE de las consultas: "Inés Núñez" -> "ines nunez". Lo que escribe
     * la persona se busca como texto: %, _ y la barra no actúan como comodines. Si no escribió nada, null (no filtra).
     */
    public static String normalizar(String q) {
        if (q == null || q.isBlank()) {
            return null;
        }
        return Normalizer.normalize(q.trim(), Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT)
            .replace("\\", "\\\\")
            .replace("%", "\\%")
            .replace("_", "\\_");
    }
}
