package eda.adt;

import java.util.NoSuchElementException;

// >>> adt.DequeADT
/**
 * Fila de duas pontas: insere, consulta e remove em ambos os extremos.
 *
 * <p>Serve de pilha (usando só um extremo) e de fila (entrando por um e saindo pelo outro).
 *
 * @param <E> tipo dos elementos
 */
public interface DequeADT<E> extends Container<E> {

    /**
     * Insere um elemento no início.
     *
     * @param e elemento a inserir
     */
    void addFirst(E e);

    /**
     * Insere um elemento no fim.
     *
     * @param e elemento a inserir
     */
    void addLast(E e);

    /**
     * Remove e devolve o primeiro elemento.
     *
     * @return o elemento que estava no início
     * @throws NoSuchElementException se estiver vazia
     */
    E removeFirst();

    /**
     * Remove e devolve o último elemento.
     *
     * @return o elemento que estava no fim
     * @throws NoSuchElementException se estiver vazia
     */
    E removeLast();

    /**
     * Devolve o primeiro elemento sem o remover.
     *
     * @return o elemento no início
     * @throws NoSuchElementException se estiver vazia
     */
    E peekFirst();

    /**
     * Devolve o último elemento sem o remover.
     *
     * @return o elemento no fim
     * @throws NoSuchElementException se estiver vazia
     */
    E peekLast();
}
// <<<
