package eda.adt;

import java.util.NoSuchElementException;

// >>> adt.DisjointSetADT
/**
 * Conjuntos disjuntos (union-find): mantém uma partição de elementos em grupos e responde a
 * "estes dois estão no mesmo grupo?" enquanto os grupos se vão fundindo.
 *
 * <p>Os grupos só se juntam, nunca se separam. Iterar a estrutura percorre todos os elementos.
 *
 * @param <E> tipo dos elementos; têm de ter {@code equals} e {@code hashCode} coerentes
 */
public interface DisjointSetADT<E> extends Container<E> {

    /**
     * Acrescenta um elemento num grupo só seu.
     *
     * @param e elemento novo; não pode ser {@code null}
     * @return {@code true} se foi acrescentado, {@code false} se já existia
     */
    boolean makeSet(E e);

    /**
     * Devolve o representante do grupo de um elemento. Dois elementos estão no mesmo grupo se e
     * só se têm o mesmo representante.
     *
     * @param e elemento a localizar
     * @return o representante do grupo
     * @throws NoSuchElementException se o elemento não tiver sido acrescentado
     */
    E find(E e);

    /**
     * Junta os grupos de dois elementos.
     *
     * @param a um elemento
     * @param b outro elemento
     * @return {@code true} se dois grupos foram fundidos, {@code false} se já eram o mesmo
     * @throws NoSuchElementException se algum dos elementos não existir
     */
    boolean union(E a, E b);

    /**
     * Indica se dois elementos estão no mesmo grupo.
     *
     * @param a um elemento
     * @param b outro elemento
     * @return {@code true} se tiverem o mesmo representante
     * @throws NoSuchElementException se algum dos elementos não existir
     */
    default boolean connected(E a, E b) { return find(a).equals(find(b)); }

    /**
     * Devolve o número de grupos.
     *
     * @return quantos grupos distintos existem
     */
    int setCount();

    /**
     * Devolve o tamanho do grupo de um elemento.
     *
     * @param e elemento a localizar
     * @return número de elementos do grupo, incluindo o próprio
     * @throws NoSuchElementException se o elemento não existir
     */
    int setSize(E e);
}
// <<<
