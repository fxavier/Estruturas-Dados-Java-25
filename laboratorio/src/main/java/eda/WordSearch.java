package eda;

import java.util.ArrayList;
import java.util.List;

public final class WordSearch {
    // >>> WordSearch.find
    private static final class Node { Node[] next = new Node[26]; String word; }

    public static List<String> find(char[][] b, String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node n = root;
            for (char c : w.toCharArray()) {
                if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
                n = n.next[c - 'a'];
            }
            n.word = w;
        }
        List<String> out = new ArrayList<>();
        for (int r = 0; r < b.length; r++)
            for (int c = 0; c < b[0].length; c++) dfs(b, r, c, root, out);
        return out;
    }
    private static void dfs(char[][] b, int r, int c, Node parent, List<String> out) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return;
        char ch = b[r][c];
        if (ch == '#' || parent.next[ch - 'a'] == null) return;   // visitada ou prefixo inexistente
        Node n = parent.next[ch - 'a'];
        if (n.word != null) { out.add(n.word); n.word = null; }   // evitar duplicados
        b[r][c] = '#';
        dfs(b, r + 1, c, n, out); dfs(b, r - 1, c, n, out);
        dfs(b, r, c + 1, n, out); dfs(b, r, c - 1, n, out);
        b[r][c] = ch;                                              // repor
    }
    // <<<
}
