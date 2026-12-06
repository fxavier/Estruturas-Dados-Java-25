package eda.adt;

import java.util.NoSuchElementException;
import java.util.Objects;

// >>> adt.StackADT
/**
 * Pilha (LIFO): o último elemento a entrar é o primeiro a sair.
 *
 * <p>A iteração percorre do topo para a base.
 *
 * @param <E> tipo dos elementos
 */
public interface StackADT<E> extends Container<E> {

    /**
     * Coloca um elemento no topo.
     *
     * @param e elemento a empilhar
     */
    void push(E e);

    /**
     * Remove e devolve o elemento do topo.
     *
     * @return o elemento que estava no topo
     * @throws NoSuchElementException se a pilha estiver vazia
     */
    E pop();

    /**
     * Devolve o elemento do topo sem o remover.
     *
     * @return o elemento no topo
     * @throws NoSuchElementException se a pilha estiver vazia
     */
    E peek();

    /**
     * Devolve a distância de um elemento ao topo.
     *
     * @param o elemento a procurar; pode ser {@code null}
     * @return 1 se estiver no topo, 2 se estiver logo abaixo, etc.; {@code -1} se não existir
     */
    default int search(Object o) {
        int d = 1;
        for (E e : this) { if (Objects.equals(e, o)) return d; d++; }
        return -1;
    }
}
// <<<
