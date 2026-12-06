package eda.adt;

import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.function.Predicate;

// >>> adt.LinkedDeque
/**
 * Lista duplamente ligada com dois nós sentinela. Implementa {@link ListADT} e {@link DequeADT}:
 * a mesma classe serve de lista e de fila de duas pontas.
 *
 * <p>Inserir e remover nos extremos é O(1). O acesso por índice é O(n), mas começa pelo extremo
 * mais próximo, por isso percorre no máximo metade da lista. As sentinelas {@code head} e
 * {@code tail} nunca guardam dados; existem para que ligar e desligar um nó não tenha casos
 * especiais de lista vazia.
 *
 * @param <E> tipo dos elementos
 */
public final class LinkedDeque<E> implements ListADT<E>, DequeADT<E> {

    /** Nó da lista. Classe estática: não precisa de referência para a lista que a contém. */
    private static final class Node<E> {
        E item;
        Node<E> prev, next;
        Node(E item) { this.item = item; }
    }

    private final Node<E> head = new Node<>(null), tail = new Node<>(null);
    private int size;

    /** Cria uma lista vazia. */
    public LinkedDeque() { head.next = tail; tail.prev = head; }

    @Override public int size() { return size; }

    @Override public void clear() { head.next = tail; tail.prev = head; size = 0; }

    /** O(1). */
    @Override public void addFirst(E e) { linkBefore(head.next, e); }

    /** O(1). */
    @Override public void addLast(E e) { linkBefore(tail, e); }

    /** O(1). Equivale a {@link #addLast(Object)}. */
    @Override public void add(E e) { addLast(e); }

    /** O(min(index, size - index)). */
    @Override public void add(int index, E e) {
        Objects.checkIndex(index, size + 1);
        linkBefore(index == size ? tail : node(index), e);
    }

    /** O(1). */
    @Override public E removeFirst() { return unlink(first()); }

    /** O(1). */
    @Override public E removeLast() { return unlink(last()); }

    /** O(1). */
    @Override public E peekFirst() { return first().item; }

    /** O(1). */
    @Override public E peekLast() { return last().item; }

    /** O(min(index, size - index)). */
    @Override public E get(int index) { return node(Objects.checkIndex(index, size)).item; }

    /** O(min(index, size - index)). */
    @Override public E set(int index, E e) {
        Node<E> n = node(Objects.checkIndex(index, size));
        E old = n.item;
        n.item = e;
        return old;
    }

    /** O(min(index, size - index)). */
    @Override public E removeAt(int index) { return unlink(node(Objects.checkIndex(index, size))); }

    /** O(n). */
    @Override public boolean remove(Object o) {
        for (Node<E> n = head.next; n != tail; n = n.next)
            if (Objects.equals(n.item, o)) { unlink(n); return true; }
        return false;
    }

    /** O(n). */
    @Override public int indexOf(Object o) {
        int i = 0;
        for (Node<E> n = head.next; n != tail; n = n.next, i++) if (Objects.equals(n.item, o)) return i;
        return -1;
    }

    /** O(n): percorre os nós uma vez e desliga os que saem. */
    @Override public boolean removeIf(Predicate<? super E> filter) {
        int before = size;
        for (Node<E> n = head.next; n != tail; n = n.next) if (filter.test(n.item)) unlink(n); // n.next continua válido
        return size != before;
    }

    @Override public Iterator<E> iterator() {
        return new Iterator<>() {
            private Node<E> cur = head.next;

            @Override public boolean hasNext() { return cur != tail; }

            @Override public E next() {
                if (cur == tail) throw new NoSuchElementException();
                E e = cur.item;
                cur = cur.next;
                return e;
            }
        };
    }

    private Node<E> first() {
        if (size == 0) throw new NoSuchElementException("lista vazia");
        return head.next;
    }

    private Node<E> last() {
        if (size == 0) throw new NoSuchElementException("lista vazia");
        return tail.prev;
    }

    /** Devolve o nó na posição {@code index}, partindo do extremo mais próximo. */
    private Node<E> node(int index) {
        Node<E> n;
        if (index < size / 2) { n = head.next; for (int i = 0; i < index; i++) n = n.next; }
        else { n = tail.prev; for (int i = size - 1; i > index; i--) n = n.prev; }
        return n;
    }

    private void linkBefore(Node<E> succ, E e) {
        Node<E> n = new Node<>(e);
        n.prev = succ.prev; n.next = succ;
        succ.prev.next = n; succ.prev = n;
        size++;
    }

    private E unlink(Node<E> n) {
        n.prev.next = n.next; n.next.prev = n.prev;
        size--;
        return n.item;
    }
}
// <<<
