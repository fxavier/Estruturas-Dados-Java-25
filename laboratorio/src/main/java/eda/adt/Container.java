package eda.adt;

import java.util.Objects;

// >>> adt.Container
/**
 * Raiz de todas as estruturas deste pacote: uma colecção finita de elementos que se pode percorrer.
 *
 * <p>Define apenas o que é comum a todas (tamanho, vazio, limpar, pertença). Cada estrutura
 * acrescenta as suas operações numa interface própria, e o código cliente depende dessa
 * interface, nunca da classe concreta.
 *
 * @param <E> tipo dos elementos guardados
 */
public interface Container<E> extends Iterable<E> {

    /**
     * Devolve o número de elementos.
     *
     * @return quantos elementos a estrutura contém
     */
    int size();

    /**
     * Indica se a estrutura não tem elementos.
     *
     * @return {@code true} se {@code size() == 0}
     */
    default boolean isEmpty() { return size() == 0; }

    /** Remove todos os elementos. Depois desta chamada, {@link #isEmpty()} devolve {@code true}. */
    void clear();

    /**
     * Procura um elemento igual a {@code o} segundo {@link Objects#equals(Object, Object)}.
     *
     * <p>Esta versão por omissão percorre tudo, em O(n). As estruturas com pesquisa mais rápida
     * (conjuntos, mapas) redefinem-na.
     *
     * @param o elemento a procurar; pode ser {@code null}
     * @return {@code true} se existir pelo menos um elemento igual
     */
    default boolean contains(Object o) {
        for (E e : this) if (Objects.equals(e, o)) return true;
        return false;
    }
}
// <<<
