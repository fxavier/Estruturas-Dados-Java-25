package eda.adt;

// >>> adt.SetADT
/**
 * Conjunto: colecção sem elementos repetidos, em que a pergunta central é "este elemento pertence?".
 *
 * @param <E> tipo dos elementos
 */
public interface SetADT<E> extends Container<E> {

    /**
     * Acrescenta um elemento, se ainda não existir.
     *
     * @param e elemento a acrescentar; não pode ser {@code null}
     * @return {@code true} se o conjunto foi alterado, {@code false} se o elemento já existia
     * @throws NullPointerException se {@code e} for {@code null}
     */
    boolean add(E e);

    /**
     * Remove um elemento.
     *
     * @param o elemento a remover
     * @return {@code true} se o elemento existia
     */
    boolean remove(Object o);

    /**
     * Indica se o elemento pertence ao conjunto. Ao contrário da versão por omissão de
     * {@link Container}, as implementações devem responder sem percorrer todos os elementos.
     *
     * @param o elemento a procurar
     * @return {@code true} se pertencer
     */
    @Override boolean contains(Object o);

    /**
     * Acrescenta todos os elementos de outra colecção.
     *
     * @param src origem dos elementos
     * @return {@code true} se o conjunto foi alterado
     */
    default boolean addAll(Iterable<? extends E> src) {
        boolean changed = false;
        for (E e : src) changed |= add(e);
        return changed;
    }

    /**
     * Remove todos os elementos que aparecem noutra colecção.
     *
     * @param src elementos a remover
     * @return {@code true} se o conjunto foi alterado
     */
    default boolean removeAll(Iterable<?> src) {
        boolean changed = false;
        for (Object o : src) changed |= remove(o);
        return changed;
    }

    /**
     * Indica se todos os elementos de outra colecção pertencem a este conjunto
     * (isto é, se ela é um subconjunto deste).
     *
     * @param src elementos a verificar
     * @return {@code true} se nenhum faltar
     */
    default boolean containsAll(Iterable<?> src) {
        for (Object o : src) if (!contains(o)) return false;
        return true;
    }
}
// <<<
