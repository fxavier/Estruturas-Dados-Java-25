package eda.adt;

import java.util.Comparator;
import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.function.Function;
import java.util.function.Predicate;

// >>> adt.Algorithms
/**
 * Métodos genéricos que funcionam sobre qualquer implementação das interfaces deste pacote.
 *
 * <p>Aqui o parâmetro de tipo pertence ao <em>método</em> ({@code static <T> ...}) e não à classe:
 * o compilador infere {@code T} em cada chamada. As assinaturas seguem a regra PECS
 * (<em>producer extends, consumer super</em>): de onde só se lê, {@code ? extends T}; para onde
 * só se escreve ou quem só consome valores (um comparador), {@code ? super T}.
 */
public final class Algorithms {
    private Algorithms() {} // classe utilitária: não se instancia

    /**
     * Troca os elementos de duas posições.
     *
     * @param list lista a alterar
     * @param i    primeira posição
     * @param j    segunda posição
     * @param <T>  tipo dos elementos
     * @throws IndexOutOfBoundsException se algum índice for inválido
     */
    public static <T> void swap(ListADT<T> list, int i, int j) {
        T tmp = list.get(i);
        list.set(i, list.get(j));
        list.set(j, tmp);
    }

    /**
     * Inverte a ordem dos elementos, no próprio lugar.
     *
     * @param list lista a inverter
     * @param <T>  tipo dos elementos
     */
    public static <T> void reverse(ListADT<T> list) {
        for (int i = 0, j = list.size() - 1; i < j; i++, j--) swap(list, i, j);
    }

    /**
     * Devolve o maior elemento segundo um comparador.
     *
     * @param items elementos a examinar (produtor: {@code ? extends T})
     * @param cmp   ordem a usar (consumidor: {@code ? super T})
     * @param <T>   tipo do resultado
     * @return o maior elemento; em caso de empate, o primeiro encontrado
     * @throws NoSuchElementException se {@code items} estiver vazio
     */
    public static <T> T max(Iterable<? extends T> items, Comparator<? super T> cmp) {
        Iterator<? extends T> it = items.iterator();
        if (!it.hasNext()) throw new NoSuchElementException("colecção vazia");
        T best = it.next();
        while (it.hasNext()) {
            T t = it.next();
            if (cmp.compare(t, best) > 0) best = t;
        }
        return best;
    }

    /**
     * Devolve o maior elemento pela ordem natural.
     *
     * @param items elementos a examinar
     * @param <T>   tipo dos elementos; tem de ser comparável consigo próprio ou com um supertipo
     * @return o maior elemento
     * @throws NoSuchElementException se {@code items} estiver vazio
     */
    public static <T extends Comparable<? super T>> T max(Iterable<? extends T> items) {
        return max(items, Comparator.<T>naturalOrder());
    }

    /**
     * Pesquisa binária numa lista ordenada. O(log n) comparações; pressupõe {@code get} em O(1).
     *
     * @param sorted lista ordenada segundo {@code cmp}
     * @param key    valor a procurar
     * @param cmp    a mesma ordem com que a lista foi ordenada
     * @param <T>    tipo da chave
     * @return o índice de um elemento igual a {@code key}; se não existir, {@code -(p) - 1}, em
     *         que {@code p} é a posição onde teria de ser inserido para manter a ordem
     */
    public static <T> int binarySearch(ListADT<? extends T> sorted, T key, Comparator<? super T> cmp) {
        int lo = 0, hi = sorted.size() - 1;
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1; // >>> evita o overflow de (lo + hi) / 2
            int c = cmp.compare(sorted.get(mid), key);
            if (c == 0) return mid;
            if (c < 0) lo = mid + 1; else hi = mid - 1;
        }
        return -lo - 1;
    }

    /**
     * Ordena a lista com merge sort: O(n log n) no pior caso e estável (elementos iguais mantêm a
     * ordem relativa). Usa O(n) de memória auxiliar.
     *
     * @param list lista a ordenar
     * @param cmp  ordem pretendida
     * @param <T>  tipo dos elementos
     */
    public static <T> void sort(ListADT<T> list, Comparator<? super T> cmp) {
        int n = list.size();
        // trabalha em arrays dinâmicos: get/set O(1) mesmo que "list" seja uma lista ligada
        ListADT<T> a = new DynamicArrayList<>(n), tmp = new DynamicArrayList<>(n);
        for (T t : list) { a.add(t); tmp.add(t); }
        mergeSort(a, tmp, 0, n, cmp);
        list.clear();
        list.addAll(a);
    }

    /**
     * Ordena a lista pela ordem natural dos elementos.
     *
     * @param list lista a ordenar
     * @param <T>  tipo dos elementos
     */
    public static <T extends Comparable<? super T>> void sort(ListADT<T> list) {
        sort(list, Comparator.<T>naturalOrder());
    }

    /**
     * Aplica uma função a cada elemento e devolve os resultados numa lista nova.
     *
     * @param src origem dos elementos
     * @param f   transformação a aplicar
     * @param <T> tipo de entrada
     * @param <R> tipo de saída
     * @return lista com {@code f(x)} para cada {@code x}, pela mesma ordem
     */
    public static <T, R> ListADT<R> map(Iterable<? extends T> src, Function<? super T, ? extends R> f) {
        ListADT<R> out = new DynamicArrayList<>();
        for (T t : src) out.add(f.apply(t));
        return out;
    }

    /**
     * Devolve numa lista nova os elementos que satisfazem uma condição.
     *
     * @param src  origem dos elementos
     * @param keep condição a satisfazer
     * @param <T>  tipo dos elementos
     * @return os elementos aceites, pela mesma ordem
     */
    public static <T> ListADT<T> filter(Iterable<? extends T> src, Predicate<? super T> keep) {
        ListADT<T> out = new DynamicArrayList<>();
        for (T t : src) if (keep.test(t)) out.add(t);
        return out;
    }

    /** Ordena {@code a[lo, hi)}; {@code tmp} é espaço de trabalho com o mesmo tamanho. */
    private static <T> void mergeSort(ListADT<T> a, ListADT<T> tmp, int lo, int hi, Comparator<? super T> cmp) {
        if (hi - lo < 2) return;
        int mid = (lo + hi) >>> 1;
        mergeSort(a, tmp, lo, mid, cmp);
        mergeSort(a, tmp, mid, hi, cmp);
        for (int k = lo; k < hi; k++) tmp.set(k, a.get(k));
        int i = lo, j = mid;
        for (int k = lo; k < hi; k++) {
            // "<= 0" e não "< 0": em caso de empate sai o da esquerda, o que dá a estabilidade
            if (j >= hi || (i < mid && cmp.compare(tmp.get(i), tmp.get(j)) <= 0)) a.set(k, tmp.get(i++));
            else a.set(k, tmp.get(j++));
        }
    }
}
// <<<
