package eda.adt;

// >>> adt.TrieADT
/**
 * Trie (árvore de prefixos): mapa de chaves de texto em que as chaves com o mesmo prefixo
 * partilham o mesmo caminho a partir da raiz.
 *
 * <p>Todas as operações custam O(L), com L o comprimento da chave, independentemente de quantas
 * chaves existem. Iterar a trie percorre as chaves por ordem alfabética (por código de carácter).
 *
 * @param <V> tipo dos valores associados às chaves
 */
public interface TrieADT<V> extends Container<String> {

    /**
     * Associa um valor a uma chave, substituindo o anterior se a chave já existir.
     *
     * @param key   chave; pode ser a string vazia, mas não {@code null}
     * @param value valor a associar
     * @return o valor anterior, ou {@code null} se a chave não existia
     * @throws NullPointerException se {@code key} for {@code null}
     */
    V put(String key, V value);

    /**
     * Devolve o valor associado a uma chave.
     *
     * @param key chave a procurar
     * @return o valor, ou {@code null} se a chave não existir
     */
    V get(String key);

    /**
     * Indica se a chave existe como chave completa (ser apenas prefixo de outra não conta).
     *
     * @param key chave a procurar
     * @return {@code true} se existir
     */
    boolean containsKey(String key);

    /**
     * Remove uma chave e apaga os nós que ficarem sem utilidade.
     *
     * @param key chave a remover
     * @return o valor que estava associado, ou {@code null} se a chave não existia
     */
    V remove(String key);

    /**
     * Indica se existe pelo menos uma chave que começa pelo prefixo dado.
     *
     * @param prefix prefixo a testar; a string vazia é prefixo de todas as chaves
     * @return {@code true} se alguma chave começar por {@code prefix}
     */
    boolean startsWith(String prefix);

    /**
     * Devolve todas as chaves que começam pelo prefixo dado (a base de um autocompletar).
     *
     * @param prefix prefixo pretendido
     * @return lista nova, por ordem alfabética; vazia se não houver nenhuma
     */
    ListADT<String> keysWithPrefix(String prefix);

    /**
     * Conta as chaves que começam pelo prefixo dado.
     *
     * @param prefix prefixo pretendido
     * @return número de chaves
     */
    int countWithPrefix(String prefix);

    /**
     * Devolve a chave mais longa que é prefixo do texto dado (por exemplo, o prefixo de rede mais
     * específico de um endereço).
     *
     * @param text texto a analisar
     * @return a chave mais longa que é prefixo de {@code text}, ou {@code null} se nenhuma for
     */
    String longestPrefixOf(String text);
}
// <<<
