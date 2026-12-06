package eda.adt;

import java.util.NoSuchElementException;

// >>> adt.TreeADT
/**
 * Árvore binária de pesquisa: guarda elementos distintos por ordem, de modo que, em cada nó, tudo
 * o que está à esquerda é menor e tudo o que está à direita é maior.
 *
 * <p>As operações de pesquisa custam O(altura). A altura é O(log n) numa árvore equilibrada e
 * pode chegar a n numa árvore simples que receba os elementos já ordenados. A iteração
 * ({@code for (E e : arvore)}) percorre os elementos por ordem crescente.
 *
 * @param <E> tipo dos elementos
 */
public interface TreeADT<E> extends Container<E> {

    // ----- alteração -----

    /**
     * Insere um elemento, se ainda não existir.
     *
     * @param e elemento a inserir; não pode ser {@code null}
     * @return {@code true} se a árvore foi alterada, {@code false} se o elemento já existia
     * @throws NullPointerException se {@code e} for {@code null}
     */
    boolean insert(E e);

    /**
     * Remove um elemento.
     *
     * @param e elemento a remover
     * @return {@code true} se o elemento existia
     */
    boolean remove(E e);

    /**
     * Remove e devolve o menor elemento.
     *
     * @return o menor elemento
     * @throws NoSuchElementException se a árvore estiver vazia
     */
    E removeMin();

    /**
     * Remove e devolve o maior elemento.
     *
     * @return o maior elemento
     * @throws NoSuchElementException se a árvore estiver vazia
     */
    E removeMax();

    // ----- pesquisa -----

    /**
     * Indica se o elemento existe, descendo a árvore em O(altura) em vez de a percorrer toda.
     *
     * @param o elemento a procurar
     * @return {@code true} se existir
     */
    @Override boolean contains(Object o);

    /**
     * Devolve o menor elemento (o nó mais à esquerda).
     *
     * @return o menor elemento
     * @throws NoSuchElementException se a árvore estiver vazia
     */
    E min();

    /**
     * Devolve o maior elemento (o nó mais à direita).
     *
     * @return o maior elemento
     * @throws NoSuchElementException se a árvore estiver vazia
     */
    E max();

    /**
     * Devolve o maior elemento menor ou igual a {@code e}.
     *
     * @param e valor de referência; não precisa de existir na árvore
     * @return esse elemento, ou {@code null} se todos forem maiores
     */
    E floor(E e);

    /**
     * Devolve o menor elemento maior ou igual a {@code e}.
     *
     * @param e valor de referência; não precisa de existir na árvore
     * @return esse elemento, ou {@code null} se todos forem menores
     */
    E ceiling(E e);

    /**
     * Devolve o antecessor: o maior elemento estritamente menor que {@code e}.
     *
     * @param e valor de referência; não precisa de existir na árvore
     * @return o antecessor, ou {@code null} se não houver
     */
    E predecessor(E e);

    /**
     * Devolve o sucessor: o menor elemento estritamente maior que {@code e}.
     *
     * @param e valor de referência; não precisa de existir na árvore
     * @return o sucessor, ou {@code null} se não houver
     */
    E successor(E e);

    // ----- forma da árvore -----

    /**
     * Devolve o elemento guardado na raiz.
     *
     * @return o elemento da raiz
     * @throws NoSuchElementException se a árvore estiver vazia
     */
    E root();

    /**
     * Devolve a altura: o número de nós no caminho mais longo da raiz até uma folha.
     *
     * @return 0 se a árvore estiver vazia, 1 se só tiver raiz, e assim por diante
     */
    int height();

    /**
     * Devolve a profundidade de um elemento: o número de arestas entre ele e a raiz.
     *
     * @param e elemento a localizar
     * @return 0 para a raiz, 1 para os filhos dela, etc.; {@code -1} se o elemento não existir
     */
    int depth(E e);

    /**
     * Conta as folhas (nós sem filhos).
     *
     * @return número de folhas
     */
    int leafCount();

    /**
     * Indica se a árvore está equilibrada no sentido AVL: em todos os nós, as alturas das duas
     * subárvores diferem no máximo 1.
     *
     * @return {@code true} se estiver equilibrada (uma árvore vazia está)
     */
    boolean isBalanced();

    /**
     * Devolve o antepassado comum mais baixo de dois elementos: o nó mais fundo que tem ambos na
     * sua subárvore (um nó conta como antepassado de si próprio).
     *
     * @param a primeiro elemento
     * @param b segundo elemento
     * @return o elemento desse nó
     * @throws NoSuchElementException se algum dos dois não existir na árvore
     */
    E lowestCommonAncestor(E a, E b);

    // ----- percursos -----

    /**
     * Percurso em ordem (esquerda, nó, direita): devolve os elementos por ordem crescente.
     *
     * @return lista nova com todos os elementos
     */
    ListADT<E> inOrder();

    /**
     * Percurso em pré-ordem (nó, esquerda, direita): cada nó aparece antes dos seus descendentes.
     * Inserir os elementos por esta ordem numa árvore simples reconstrói a mesma forma.
     *
     * @return lista nova com todos os elementos
     */
    ListADT<E> preOrder();

    /**
     * Percurso em pós-ordem (esquerda, direita, nó): cada nó aparece depois dos seus descendentes.
     *
     * @return lista nova com todos os elementos
     */
    ListADT<E> postOrder();

    /**
     * Percurso por níveis (em largura): a raiz, depois os filhos dela, depois os netos, sempre da
     * esquerda para a direita.
     *
     * @return lista nova com todos os elementos
     */
    ListADT<E> levelOrder();
}
// <<<
