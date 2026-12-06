package eda;

import java.util.*;

public final class BstProblems {
    private BstProblems() {}
    public static final class TreeNode {
        public int val; public TreeNode left, right;
        public TreeNode(int v) { val = v; }
        public TreeNode(int v, TreeNode l, TreeNode r) { val = v; left = l; right = r; }
    }

    // >>> BstProblems.isValidBst
    /** Validar BST: propagar limites (não basta comparar com os filhos). */
    public static boolean isValidBst(TreeNode n) { return check(n, Long.MIN_VALUE, Long.MAX_VALUE); }
    private static boolean check(TreeNode n, long lo, long hi) {
        if (n == null) return true;
        if (n.val <= lo || n.val >= hi) return false;
        return check(n.left, lo, n.val) && check(n.right, n.val, hi);
    }
    // <<<

    // >>> BstProblems.lca
    /** Ancestral comum mais baixo numa árvore binária. O(n). */
    public static TreeNode lca(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode l = lca(root.left, p, q), r = lca(root.right, p, q);
        return (l != null && r != null) ? root : (l != null ? l : r);
    }
    // <<<

    // >>> BstProblems.levelOrder
    public static List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> out = new ArrayList<>();
        if (root == null) return out;
        Deque<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            int size = q.size();                    // fixar o tamanho do nível actual
            List<Integer> level = new ArrayList<>(size);
            for (int i = 0; i < size; i++) {
                TreeNode n = q.poll();
                level.add(n.val);
                if (n.left != null) q.add(n.left);
                if (n.right != null) q.add(n.right);
            }
            out.add(level);
        }
        return out;
    }
    // <<<
}
