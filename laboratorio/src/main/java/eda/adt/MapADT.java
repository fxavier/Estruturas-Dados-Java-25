package eda.adt;
import java.util.Objects;
import java.util.function.Function;

// >>> adt.MapADT
/**
 * Mapa (dicionário): associa a cada chave, no máximo, um valor.
 *
 * <p>Iterar um mapa percorre as suas entradas. As chaves não podem ser {@code null}; os valores
 * podem, e por isso {@link #get(Object)} devolver {@code null} não distingue "chave ausente" de
 * "valor nulo": para isso existe {@link #containsKey(Object)}.
 *
 * <p>As consultas recebem {@code Object} e não {@code K}, como em {@code java.util.Map}: procurar
 * uma chave de outro tipo é uma pergunta legítima, cuja resposta é simplesmente "não existe".
 *
 * @param <K> tipo das chaves
 * @param <V> tipo dos valores
 */
public interface MapADT<K, V> extends Container<MapADT.Entry<K, V>> {

    /**
     * Par chave-valor imutável. Um record gera {@code equals}, {@code hashCode} e {@code toString}.
     *
     * @param key   a chave
     * @param value o valor associado
     * @param <K>   tipo da chave
     * @param <V>   tipo do valor
     */
    record Entry<K, V>(K key, V value) {}

    /**
     * Associa o valor à chave, substituindo o valor anterior se a chave já existir.
     *
     * @param key   chave; não pode ser {@code null}
     * @param value valor a associar
     * @return o valor anterior, ou {@code null} se a chave não existia
     * @throws NullPointerException se {@code key} for {@code null}
     */
    V put(K key, V value);

    /**
     * Devolve o valor associado à chave.
     *
     * @param key chave a procurar
     * @return o valor, ou {@code null} se a chave não existir
     */
    V get(Object key);

    /**
     * Remove a chave e o seu valor.
     *
     * @param key chave a remover
     * @return o valor que estava associado, ou {@code null} se a chave não existia
     */
    V remove(Object key);

    /**
     * Indica se a chave existe no mapa.
     *
     * @param key chave a procurar
     * @return {@code true} se existir uma entrada com essa chave
     */
    boolean containsKey(Object key);

    /**
     * Devolve o valor associado à chave, ou um valor alternativo se ela não existir.
     *
     * @param key      chave a procurar
     * @param fallback valor a devolver quando a chave não existe
     * @return o valor associado, ou {@code fallback}
     */
    default V getOrDefault(Object key, V fallback) {
        return containsKey(key) ? get(key) : fallback;
    }

    /**
     * Devolve uma cópia das chaves, pela ordem de iteração do mapa.
     *
     * @return lista nova com todas as chaves
     */
    default ListADT<K> keys() {
        var out = new DynamicArrayList<K>(size());
        for (Entry<K, V> e : this) out.add(e.key());
        return out;
    }

    /**
     * Devolve uma cópia dos valores, pela ordem de iteração do mapa.
     *
     * @return lista nova com todos os valores
     */
    default ListADT<V> values() {
        var out = new DynamicArrayList<V>(size());
        for (Entry<K, V> e : this) out.add(e.value());
        return out;
    }

    /**
     * Associa o valor à chave só se ela ainda não existir.
     *
     * @param key   chave; não pode ser {@code null}
     * @param value valor a associar
     * @return o valor que já lá estava, ou {@code null} se a chave não existia e foi inserida
     */
    default V putIfAbsent(K key, V value) {
        return containsKey(key) ? get(key) : put(key, value);
    }

    /**
     * Devolve o valor da chave; se ela não existir, calcula-o, guarda-o e devolve-o.
     * É a base de padrões como "mapa de listas" e de memoização.
     *
     * @param key     chave; não pode ser {@code null}
     * @param mapping função que calcula o valor a partir da chave, chamada só se for preciso
     * @return o valor existente ou o acabado de calcular
     */
    default V computeIfAbsent(K key, Function<? super K, ? extends V> mapping) {
        if (containsKey(key)) return get(key);
        V v = mapping.apply(key);
        put(key, v);
        return v;
    }

    /**
     * Indica se algum valor do mapa é igual a {@code value}. O(n): os mapas indexam por chave.
     *
     * @param value valor a procurar; pode ser {@code null}
     * @return {@code true} se existir pelo menos uma entrada com esse valor
     */
    default boolean containsValue(Object value) {
        for (Entry<K, V> e : this) if (Objects.equals(e.value(), value)) return true;
        return false;
    }

    /**
     * Copia todas as entradas de outro mapa, substituindo os valores das chaves que já existam.
     *
     * @param other mapa de origem
     */
    default void putAll(MapADT<? extends K, ? extends V> other) {
        for (Entry<? extends K, ? extends V> e : other) put(e.key(), e.value());
    }
}
// <<<
