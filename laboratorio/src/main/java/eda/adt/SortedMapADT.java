package eda.adt;

import java.util.NoSuchElementException;

// >>> adt.SortedMapADT
/**
 * Mapa ordenado: além das operações de {@link MapADT}, mantém as chaves por ordem e responde a
 * perguntas de vizinhança (menor, maior, antecessor, sucessor).
 *
 * <p>A iteração percorre as entradas por ordem crescente de chave.
 *
 * @param <K> tipo das chaves
 * @param <V> tipo dos valores
 */
public interface SortedMapADT<K, V> extends MapADT<K, V> {

    /**
     * Devolve a menor chave.
     *
     * @return a menor chave do mapa
     * @throws NoSuchElementException se o mapa estiver vazio
     */
    K firstKey();

    /**
     * Devolve a maior chave.
     *
     * @return a maior chave do mapa
     * @throws NoSuchElementException se o mapa estiver vazio
     */
    K lastKey();

    /**
     * Devolve a maior chave menor ou igual a {@code key}.
     *
     * @param key chave de referência; não precisa de existir no mapa
     * @return essa chave, ou {@code null} se todas forem maiores
     */
    K floorKey(K key);

    /**
     * Devolve a menor chave maior ou igual a {@code key}.
     *
     * @param key chave de referência; não precisa de existir no mapa
     * @return essa chave, ou {@code null} se todas forem menores
     */
    K ceilingKey(K key);

    /**
     * Devolve a maior chave estritamente menor que {@code key} (o antecessor).
     *
     * @param key chave de referência; não precisa de existir no mapa
     * @return essa chave, ou {@code null} se não houver nenhuma menor
     */
    K lowerKey(K key);

    /**
     * Devolve a menor chave estritamente maior que {@code key} (o sucessor).
     *
     * @param key chave de referência; não precisa de existir no mapa
     * @return essa chave, ou {@code null} se não houver nenhuma maior
     */
    K higherKey(K key);
}
// <<<
