package eda;

import java.util.*;

public final class Leaderboard {
    private record Entry(String name, long score) {}
    private final Map<String, Entry> byName = new HashMap<>();
    private final TreeSet<Entry> sorted = new TreeSet<>(
        Comparator.comparingLong(Entry::score).reversed().thenComparing(Entry::name)); // score desc, nome asc

    // >>> Leaderboard.core
    public void setScore(String name, long score) {
        Entry old = byName.get(name);
        if (old != null) sorted.remove(old);          // remover a entrada antiga ANTES de inserir a nova
        Entry e = new Entry(name, score);
        byName.put(name, e);
        sorted.add(e);                                // O(log n)
    }
    public List<String> top(int k) {
        List<String> out = new ArrayList<>(k);
        for (Entry e : sorted) { if (out.size() == k) break; out.add(e.name()); }
        return out;                                   // O(k)
    }
    /** Posição (1 = primeiro). headSet().size() é O(n) no JDK; com muitos jogadores usar árvore com contagem de subárvores (ou ZSET do Redis, O(log n)). */
    public int rank(String name) {
        Entry e = byName.get(name);
        return e == null ? -1 : sorted.headSet(e).size() + 1;
    }
    // <<<
}
