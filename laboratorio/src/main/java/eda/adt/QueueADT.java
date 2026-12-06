package eda.adt;

import java.util.NoSuchElementException;

// >>> adt.QueueADT
/**
 * Fila (FIFO): o primeiro elemento a entrar é o primeiro a sair.
 *
 * <p>A iteração percorre da frente para o fim.
 *
 * @param <E> tipo dos elementos
 */
public interface QueueADT<E> extends Container<E> {

    /**
     * Acrescenta um elemento no fim da fila.
     *
     * @param e elemento a enfileirar
     */
    void enqueue(E e);

    /**
     * Remove e devolve o elemento da frente.
     *
     * @return o elemento há mais tempo na fila
     * @throws NoSuchElementException se a fila estiver vazia
     */
    E dequeue();

    /**
     * Devolve o elemento da frente sem o remover.
     *
     * @return o elemento há mais tempo na fila
     * @throws NoSuchElementException se a fila estiver vazia
     */
    E front();

    /**
     * Devolve o elemento do fim (o último a entrar) sem o remover.
     *
     * @return o elemento há menos tempo na fila
     * @throws NoSuchElementException se a fila estiver vazia
     */
    E back();
}
// <<<
