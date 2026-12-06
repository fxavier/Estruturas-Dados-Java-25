package eda;

import java.util.*;

public final class Trie {
    private static final class Node {
        final Map<Character, Node> kids = new TreeMap<>(); // TreeMap: ordem lexicográfica nas sugestões
        boolean end;
    }
    private final Node root = new Node();

    // >>> Trie.insert
    public void insert(String w) {
        Node n = root;
        for (char c : w.toCharArray()) n = n.kids.computeIfAbsent(c, k -> new Node());
        n.end = true;
    }
    // <<<

    private Node find(String prefix) {
        Node n = root;
        for (char c : prefix.toCharArray()) { n = n.kids.get(c); if (n == null) return null; }
        return n;
    }
    public boolean contains(String w) { Node n = find(w); return n != null && n.end; }
    public boolean startsWith(String p) { return find(p) != null; }

    // >>> Trie.autocomplete
    public List<String> autocomplete(String prefix, int limit) {
        List<String> out = new ArrayList<>();
        Node n = find(prefix);
        if (n != null) collect(n, new StringBuilder(prefix), out, limit);
        return out;
    }
    private void collect(Node n, StringBuilder sb, List<String> out, int limit) {
        if (out.size() >= limit) return;
        if (n.end) out.add(sb.toString());
        for (var e : n.kids.entrySet()) {
            sb.append(e.getKey());
            collect(e.getValue(), sb, out, limit);
            sb.deleteCharAt(sb.length() - 1);   // backtracking
        }
    }
    // <<<
}
