package eda.adt;

import java.util.NoSuchElementException;

// >>> adt.PriorityQueueADT
/**
 * Fila de prioridade: sai sempre o elemento de maior prioridade, seja qual for a ordem de entrada.
 *
 * <p>"Maior prioridade" é o <em>menor</em> elemento segundo a ordem definida na construção.
 * A iteração não segue a ordem de prioridade; para isso, chama {@link #poll()} repetidamente.
 *
 * @param <E> tipo dos elementos
 */
public interface PriorityQueueADT<E> extends Container<E> {

    /**
     * Insere um elemento.
     *
     * @param e elemento a inserir; não pode ser {@code null}
     * @throws NullPointerException se {@code e} for {@code null}
     */
    void offer(E e);

    /**
     * Remove e devolve o elemento de maior prioridade.
     *
     * @return o menor elemento segundo a ordem da fila
     * @throws NoSuchElementException se a fila estiver vazia
     */
    E poll();

    /**
     * Devolve o elemento de maior prioridade sem o remover.
     *
     * @return o menor elemento segundo a ordem da fila
     * @throws NoSuchElementException se a fila estiver vazia
     */
    E peek();

    /**
     * Insere todos os elementos de outra colecção.
     *
     * @param src origem dos elementos
     */
    default void offerAll(Iterable<? extends E> src) {
        for (E e : src) offer(e);
    }

    /**
     * Esvazia a fila e devolve os elementos por ordem de prioridade. O(n log n).
     *
     * @return lista com todos os elementos, do mais para o menos prioritário
     */
    default ListADT<E> drain() {
        ListADT<E> out = new DynamicArrayList<>(size());
        while (!isEmpty()) out.add(poll());
        return out;
    }
}
// <<<
