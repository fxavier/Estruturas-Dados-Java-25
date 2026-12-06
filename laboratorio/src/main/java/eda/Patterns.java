package eda;

import java.util.*;

@SuppressWarnings("unchecked")
public final class Patterns {
    private Patterns() {}

    // >>> Patterns.twoSum
    /** Índices de dois números que somam alvo. O(n) com mapa valor -> índice. */
    public static int[] twoSum(int[] a, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < a.length; i++) {
            Integer j = seen.get(target - a[i]);       // procurar o complemento ANTES de inserir
            if (j != null) return new int[]{j, i};
            seen.put(a[i], i);
        }
        return new int[0];
    }
    // <<<

    // >>> Patterns.longestUnique
    /** Maior substring sem repetições: janela deslizante. O(n). */
    public static int longestUnique(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int best = 0, left = 0;
        for (int r = 0; r < s.length(); r++) {
            Integer prev = last.put(s.charAt(r), r);
            if (prev != null && prev >= left) left = prev + 1;   // saltar para depois da repetição
            best = Math.max(best, r - left + 1);
        }
        return best;
    }
    // <<<

    // >>> Patterns.kadane
    public static int maxSubarray(int[] a) {
        int best = a[0], cur = a[0];
        for (int i = 1; i < a.length; i++) {
            cur = Math.max(a[i], cur + a[i]);          // continuar ou recomeçar aqui
            best = Math.max(best, cur);
        }
        return best;
    }
    // <<<

    // >>> Patterns.threeSum
    /** Triplos únicos com soma 0: ordenar + dois ponteiros. O(n²). */
    public static List<List<Integer>> threeSum(int[] a) {
        Arrays.sort(a);
        List<List<Integer>> out = new ArrayList<>();
        for (int i = 0; i < a.length - 2; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;   // evitar duplicados no primeiro elemento
            int l = i + 1, r = a.length - 1;
            while (l < r) {
                int s = a[i] + a[l] + a[r];
                if (s == 0) {
                    out.add(List.of(a[i], a[l], a[r]));
                    while (l < r && a[l] == a[l + 1]) l++;
                    while (l < r && a[r] == a[r - 1]) r--;
                    l++; r--;
                } else if (s < 0) l++; else r--;
            }
        }
        return out;
    }
    // <<<

    // >>> Patterns.permutations
    public static List<List<Integer>> permutations(int[] a) {
        List<List<Integer>> out = new ArrayList<>();
        backtrack(a, new boolean[a.length], new ArrayList<>(), out);
        return out;
    }
    private static void backtrack(int[] a, boolean[] used, List<Integer> cur, List<List<Integer>> out) {
        if (cur.size() == a.length) { out.add(new ArrayList<>(cur)); return; } // copiar: cur é reutilizado
        for (int i = 0; i < a.length; i++) {
            if (used[i]) continue;
            used[i] = true; cur.add(a[i]);              // escolher
            backtrack(a, used, cur, out);               // explorar
            cur.remove(cur.size() - 1); used[i] = false; // desfazer
        }
    }
    // <<<

    // >>> Patterns.mergeIntervals
    public static int[][] mergeIntervals(int[][] iv) {
        int[][] s = iv.clone();
        Arrays.sort(s, Comparator.comparingInt(x -> x[0]));
        List<int[]> out = new ArrayList<>();
        for (int[] cur : s) {
            if (out.isEmpty() || out.getLast()[1] < cur[0]) out.add(cur.clone()); // getLast: SequencedCollection (Java 21)
            else out.getLast()[1] = Math.max(out.getLast()[1], cur[1]);
        }
        return out.toArray(new int[0][]);
    }
    // <<<

    // >>> Patterns.groupAnagrams
    /** Agrupar anagramas: chave canónica = contagem de letras (O(n·k), sem ordenar). */
    public static List<List<String>> groupAnagrams(String[] words) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String w : words) {
            int[] count = new int[26];
            for (char c : w.toCharArray()) count[c - 'a']++;
            groups.computeIfAbsent(Arrays.toString(count), k -> new ArrayList<>()).add(w);
        }
        return new ArrayList<>(groups.values());
    }
    // <<<

    // >>> Patterns.longestConsecutive
    /** Maior sequência de inteiros consecutivos, sem ordenar: O(n) com HashSet. */
    public static int longestConsecutive(int[] a) {
        Set<Integer> set = new HashSet<>();
        for (int x : a) set.add(x);
        int best = 0;
        for (int x : set) {
            if (set.contains(x - 1)) continue;          // só começar nos inícios de sequência
            int len = 1;
            while (set.contains(x + len)) len++;
            best = Math.max(best, len);
        }
        return best;
    }
    // <<<

    // >>> Patterns.topKFrequent
    /** Top-k mais frequentes: contagem + bucket sort por frequência, O(n). */
    public static int[] topKFrequent(int[] a, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : a) freq.merge(x, 1, Integer::sum);
        List<Integer>[] buckets = new List[a.length + 1];   // índice = frequência
        for (var e : freq.entrySet()) {
            if (buckets[e.getValue()] == null) buckets[e.getValue()] = new ArrayList<>();
            buckets[e.getValue()].add(e.getKey());
        }
        int[] out = new int[k];
        int n = 0;
        for (int f = buckets.length - 1; f > 0 && n < k; f--)
            if (buckets[f] != null) for (int x : buckets[f]) { if (n < k) out[n++] = x; }
        return out;
    }
    // <<<

    // >>> Patterns.subarraySum
    /** Nº de subarrays com soma k (aceita negativos): prefix sums + mapa. O(n). */
    public static int subarraySum(int[] nums, int k) {
        Map<Long, Integer> seen = new HashMap<>();
        seen.put(0L, 1);                 // prefixo vazio: cobre subarrays que começam em 0
        long prefix = 0;
        int count = 0;
        for (int x : nums) {
            prefix += x;
            count += seen.getOrDefault(prefix - k, 0);
            seen.merge(prefix, 1, Integer::sum);
        }
        return count;
    }
    // <<<
}
