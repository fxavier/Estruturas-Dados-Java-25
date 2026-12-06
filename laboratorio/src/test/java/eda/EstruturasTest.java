package eda;

import static org.junit.jupiter.api.Assertions.*;

import java.util.*;
import java.util.concurrent.ThreadLocalRandom;
import org.junit.jupiter.api.Test;

class EstruturasTest {
    @Test void dynamicArrayGrowsAndRemoves() {
        var a = new DynamicArray<Integer>();
        for (int i = 0; i < 100; i++) a.add(i);
        assertEquals(100, a.size());
        assertEquals(50, a.get(50));
        assertEquals(10, a.removeAt(10));
        assertEquals(11, a.get(10));
        assertThrows(IndexOutOfBoundsException.class, () -> a.get(99));
    }

    @Test void listReverseCycleMergeRemove() {
        assertArrayEquals(new int[]{3, 2, 1}, ListAlgos.reverse(ListNode.of(1, 2, 3)).toArray());
        assertNull(ListAlgos.reverse(null));
        var h = ListNode.of(1, 2, 3, 4);
        assertFalse(ListAlgos.hasCycle(h));
        h.next.next.next.next = h.next; // ciclo
        assertTrue(ListAlgos.hasCycle(h));
        assertArrayEquals(new int[]{1, 1, 2, 3, 4, 4}, ListAlgos.mergeTwo(ListNode.of(1, 2, 4), ListNode.of(1, 3, 4)).toArray());
        assertArrayEquals(new int[]{1, 2, 3, 5}, ListAlgos.removeNthFromEnd(ListNode.of(1, 2, 3, 4, 5), 2).toArray());
        assertNull(ListAlgos.removeNthFromEnd(ListNode.of(1), 1));
    }

    @Test void stacks() {
        assertTrue(Stacks.isValid("{[()]}"));
        assertFalse(Stacks.isValid("([)]"));
        assertFalse(Stacks.isValid("(("));
        assertArrayEquals(new int[]{1, 3, 3, -1, -1}, Stacks.nextGreater(new int[]{2, 5, 3, 7, 1}));
        var m = new Stacks.MinStack();
        m.push(5); m.push(2); m.push(7);
        assertEquals(2, m.min()); m.pop(); m.pop();
        assertEquals(5, m.min());
        assertEquals(10, Stacks.largestRectangle(new int[]{2, 1, 5, 6, 2, 3}));
    }

    @Test void ringBuffer() {
        var r = new RingBuffer(3);
        assertTrue(r.offer(1)); assertTrue(r.offer(2)); assertTrue(r.offer(3));
        assertFalse(r.offer(4));
        assertEquals(1, r.poll());
        assertTrue(r.offer(4));
        assertEquals(2, r.poll()); assertEquals(3, r.poll()); assertEquals(4, r.poll());
    }

    @Test void linearProbingMapMatchesHashMap() {
        var m = new LinearProbingMap<Integer, Integer>();
        var ref = new HashMap<Integer, Integer>();
        var rnd = new Random(42);
        for (int i = 0; i < 20000; i++) {
            int k = rnd.nextInt(500), op = rnd.nextInt(3);
            if (op == 0) { m.put(k, i); ref.put(k, i); }
            else if (op == 1) { m.remove(k); ref.remove(k); }
            else assertEquals(ref.get(k), m.get(k));
        }
        assertEquals(ref.size(), m.size());
    }

    @Test void heapSortsLikeSort() {
        var h = new MinHeap();
        var rnd = new Random(1);
        int[] a = rnd.ints(1000, -500, 500).toArray();
        for (int x : a) h.offer(x);
        int[] out = new int[a.length];
        for (int i = 0; i < out.length; i++) out[i] = h.poll();
        Arrays.sort(a);
        assertArrayEquals(a, out);
    }

    @Test void heapProblems() {
        assertArrayEquals(new int[]{9, 7, 5}, HeapProblems.kLargest(new int[]{3, 9, 1, 7, 5, 2}, 3));
        var mf = new HeapProblems.MedianFinder();
        mf.add(5); mf.add(15); mf.add(1);
        assertEquals(5.0, mf.median());
        mf.add(3);
        assertEquals(4.0, mf.median());
        assertArrayEquals(new int[]{1, 1, 2, 3, 4, 4, 5, 6}, HeapProblems.mergeK(new int[][]{{1, 4, 5}, {1, 3, 4}, {2, 6}}));
    }

    @Test void avlStaysBalancedOnSortedInput() {
        var t = new AvlTree();
        for (int i = 1; i <= 1023; i++) t.insert(i);
        assertTrue(t.isValid());
        assertTrue(t.height() <= 12, "altura " + t.height()); // 1,44 log2(n) ~ 14 no máximo; sequencial dá 10
        assertTrue(t.contains(500));
        assertFalse(t.contains(2000));
        var rnd = new Random(7);
        var t2 = new AvlTree();
        for (int i = 0; i < 5000; i++) t2.insert(rnd.nextInt());
        assertTrue(t2.isValid());
    }

    @Test void bstProblems() {
        var n = new BstProblems.TreeNode(5, new BstProblems.TreeNode(3), new BstProblems.TreeNode(8));
        assertTrue(BstProblems.isValidBst(n));
        var bad = new BstProblems.TreeNode(5, new BstProblems.TreeNode(3, null, new BstProblems.TreeNode(6)), new BstProblems.TreeNode(8));
        assertFalse(BstProblems.isValidBst(bad)); // 6 > 5 numa subárvore esquerda
        assertEquals(List.of(List.of(5), List.of(3, 8)), BstProblems.levelOrder(n));
        assertSame(n, BstProblems.lca(n, n.left, n.right));
    }

    @Test void trie() {
        var t = new Trie();
        for (String w : List.of("casa", "cão", "carro", "cara", "bola")) t.insert(w);
        assertTrue(t.contains("casa"));
        assertFalse(t.contains("ca"));
        assertTrue(t.startsWith("ca"));
        assertEquals(List.of("cara", "carro", "casa"), t.autocomplete("ca", 10)); // "cão" tem 'ã', não 'a'
        assertTrue(t.startsWith("cã"));
        assertEquals(2, t.autocomplete("ca", 2).size());
    }

    @Test void graphs() {
        List<List<Integer>> g = List.of(List.of(1, 2), List.of(3), List.of(3), List.of());
        assertArrayEquals(new int[]{0, 1, 1, 2}, Graphs.bfsDistances(g, 0));
        List<List<Graphs.Edge>> w = new ArrayList<>();
        for (int i = 0; i < 6; i++) w.add(new ArrayList<>());
        int[][] es = {{0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5}, {2, 4, 8}, {3, 4, 3}, {3, 5, 6}, {4, 5, 2}};
        for (int[] e : es) { w.get(e[0]).add(new Graphs.Edge(e[1], e[2])); w.get(e[1]).add(new Graphs.Edge(e[0], e[2])); }
        assertArrayEquals(new long[]{0, 3, 2, 8, 10, 12}, Graphs.dijkstra(w, 0));
        assertEquals(List.of(0, 1, 2, 3), Graphs.topoSort(4, new int[][]{{0, 1}, {1, 2}, {2, 3}}));
        assertTrue(Graphs.topoSort(2, new int[][]{{0, 1}, {1, 0}}).isEmpty());
        char[][] grid = {"11000".toCharArray(), "11000".toCharArray(), "00100".toCharArray(), "00011".toCharArray()};
        assertEquals(3, Graphs.numIslands(grid));
    }

    @Test void unionFind() {
        var uf = new UnionFind(6);
        assertTrue(uf.union(0, 1)); assertTrue(uf.union(1, 2));
        assertFalse(uf.union(0, 2));
        assertEquals(4, uf.components());
        assertEquals(uf.find(0), uf.find(2));
    }

    @Test void rangeQueries() {
        int[] a = {3, 2, -1, 6, 5, 4, -3, 3};
        var f = new RangeQueries.Fenwick(a.length);
        for (int i = 0; i < a.length; i++) f.add(i + 1, a[i]);
        var s = new RangeQueries.SegmentTree(a);
        var rnd = new Random(3);
        for (int it = 0; it < 500; it++) {
            int l = rnd.nextInt(a.length), r = l + 1 + rnd.nextInt(a.length - l);
            long expect = 0;
            for (int i = l; i < r; i++) expect += a[i];
            assertEquals(expect, s.query(l, r));
            assertEquals(expect, f.range(l + 1, r));
            if (it % 7 == 0) { int p = rnd.nextInt(a.length), v = rnd.nextInt(20) - 10; f.add(p + 1, v - a[p]); s.set(p, v); a[p] = v; }
        }
    }

    @Test void lru() {
        var c = new LruCache<String, Integer>(2);
        c.put("a", 1); c.put("b", 2);
        assertEquals(1, c.get("a"));
        c.put("c", 3);                 // despeja b
        assertNull(c.get("b"));
        assertEquals(3, c.get("c"));
        assertEquals(2, c.size());
    }

    @Test void bloomHasNoFalseNegativesAndBoundedFpp() {
        var b = new BloomFilter(10_000, 0.01);
        for (int i = 0; i < 10_000; i++) b.add("in-" + i);
        for (int i = 0; i < 10_000; i++) assertTrue(b.mightContain("in-" + i));
        int fp = 0;
        for (int i = 0; i < 20_000; i++) if (b.mightContain("out-" + i)) fp++;
        assertTrue(fp / 20_000.0 < 0.02, "fpp observada " + fp / 20_000.0);
    }

    @Test void consistentHashingMovesFewKeys() {
        var r = new ConsistentHashRing(100);
        for (String n : List.of("A", "B", "C", "D")) r.addNode(n);
        Map<String, String> before = new HashMap<>();
        for (int i = 0; i < 10_000; i++) before.put("k" + i, r.nodeFor("k" + i));
        r.addNode("E");
        long moved = before.entrySet().stream().filter(e -> !e.getValue().equals(r.nodeFor(e.getKey()))).count();
        assertTrue(moved > 1000 && moved < 3500, "movidas " + moved); // esperado ~1/5 = 2000
        for (var e : before.entrySet()) if (!e.getValue().equals(r.nodeFor(e.getKey()))) assertEquals("E", r.nodeFor(e.getKey()));
    }

    @Test void skipList() {
        var s = new SkipList();
        var rnd = new Random(9);
        Set<Integer> ref = new HashSet<>();
        for (int i = 0; i < 5000; i++) { int k = rnd.nextInt(10_000); s.insert(k); ref.add(k); }
        for (int k = 0; k < 10_000; k++) assertEquals(ref.contains(k), s.contains(k));
    }

    @Test void dp() {
        assertEquals(9, Dp.knapsack(new int[]{1, 3, 4, 5}, new int[]{1, 4, 5, 7}, 7));
        assertEquals(3, Dp.coinChange(new int[]{1, 2, 5}, 11));
        assertEquals(-1, Dp.coinChange(new int[]{2}, 3));
        assertEquals(4, Dp.lcs("ABCBDAB", "BDCABA"));
        assertEquals(3, Dp.editDistance("kitten", "sitting"));
        assertEquals(4, Dp.lis(new int[]{10, 9, 2, 5, 3, 7, 101, 18}));
    }

    @Test void patterns() {
        assertArrayEquals(new int[]{0, 1}, Patterns.twoSum(new int[]{2, 7, 11, 15}, 9));
        assertEquals(3, Patterns.longestUnique("abcabcbb"));
        assertEquals(1, Patterns.longestUnique("bbbb"));
        assertEquals(6, Patterns.maxSubarray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}));
        assertEquals(List.of(List.of(-1, -1, 2), List.of(-1, 0, 1)), Patterns.threeSum(new int[]{-1, 0, 1, 2, -1, -4}));
        assertEquals(6, Patterns.permutations(new int[]{1, 2, 3}).size());
        assertArrayEquals(new int[][]{{1, 6}, {8, 10}}, Patterns.mergeIntervals(new int[][]{{1, 3}, {2, 6}, {8, 10}}));
    }

    @Test void hashPatterns() {
        var g = Patterns.groupAnagrams(new String[]{"eat", "tea", "tan", "ate", "nat", "bat"});
        assertEquals(3, g.size());
        assertEquals(4, Patterns.longestConsecutive(new int[]{100, 4, 200, 1, 3, 2}));
        assertEquals(0, Patterns.longestConsecutive(new int[]{}));
        int[] top = Patterns.topKFrequent(new int[]{1, 1, 1, 2, 2, 3}, 2);
        assertArrayEquals(new int[]{1, 2}, top);
    }

    @Test void sortsAndSearch() {
        var rnd = ThreadLocalRandom.current();
        int[] a = rnd.ints(2000, -1000, 1000).toArray(), b = a.clone();
        Sorts.mergeSort(a); Arrays.sort(b);
        assertArrayEquals(b, a);
        for (int k : new int[]{0, 17, 999, 1999}) assertEquals(b[k], Sorts.quickselect(b.clone(), k));
        assertEquals(2, Sorts.lowerBound(new int[]{1, 2, 4, 4, 4, 9}, 4));
        assertEquals(6, Sorts.lowerBound(new int[]{1, 2, 4, 4, 4, 9}, 10));
    }

    @Test void answerSearchAndWordSearch() {
        assertEquals(15, Sorts.minCapacity(new int[]{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}, 5));
        char[][] b = {"oaan".toCharArray(), "etae".toCharArray(), "ihkr".toCharArray(), "iflv".toCharArray()};
        var found = WordSearch.find(b, new String[]{"oath", "pea", "eat", "rain"});
        assertEquals(java.util.Set.of("oath", "eat"), new java.util.HashSet<>(found));
    }

    @Test void graphExtras() {
        assertEquals(2, Graphs.networkDelay(new int[][]{{2, 1, 1}, {2, 3, 1}, {3, 4, 1}}, 4, 2));
        assertEquals(-1, Graphs.networkDelay(new int[][]{{1, 2, 1}}, 2, 2));
        assertArrayEquals(new int[]{2, 3}, Graphs.redundantConnection(new int[][]{{1, 2}, {1, 3}, {2, 3}}));
        assertEquals(6, Graphs.kruskal(4, new int[][]{{0, 1, 1}, {1, 2, 2}, {2, 3, 3}, {0, 3, 10}, {0, 2, 5}}));
        assertEquals(-1, Graphs.kruskal(3, new int[][]{{0, 1, 1}}));
        assertEquals(3, Patterns.subarraySum(new int[]{1, -1, 0}, 0));
        assertEquals(2, Patterns.subarraySum(new int[]{1, 1, 1}, 2));
        assertTrue(ListAlgos.isPalindrome(ListNode.of(1, 2, 2, 1)));
        assertTrue(ListAlgos.isPalindrome(ListNode.of(1, 2, 1)));
        assertFalse(ListAlgos.isPalindrome(ListNode.of(1, 2, 3)));
        var l = ListNode.of(1, 2, 3, 2, 1); ListAlgos.isPalindrome(l);
        assertArrayEquals(new int[]{1, 2, 3, 2, 1}, l.toArray());
    }

    @Test void systemsExtras() throws Exception {
        var hll = new HyperLogLog(12);
        for (int i = 0; i < 200_000; i++) hll.add(i);
        double err = Math.abs(hll.estimate() - 200_000) / 200_000.0;
        assertTrue(err < 0.05, "erro " + err);                       // erro-padrão ~1,6%; 5% = ~3 sigmas
        var small = new HyperLogLog(12);
        for (int i = 0; i < 100; i++) { small.add(i); small.add(i); }
        assertTrue(Math.abs(small.estimate() - 100) < 5, "pequeno " + small.estimate());
        var lru = new LruLinkedHashMap<String, Integer>(2);
        lru.put("a", 1); lru.put("b", 2); lru.get("a"); lru.put("c", 3);
        assertFalse(lru.containsKey("b"));
        assertTrue(lru.containsKey("a") && lru.containsKey("c"));
        assertEquals("u4pruydqqvj", GeoHash.encode(57.64911, 10.40744, 11));
        double d = GeoHash.haversineKm(-25.9692, 32.5732, -25.8914, 32.6054); // Maputo -> Matola (aprox.)
        assertTrue(d > 8 && d < 11, "dist " + d);
        var batches = new ArrayList<List<String>>();
        for (int i = 0; i < 50; i++) batches.add(List.of("x", "y", "x", "z", "x"));
        assertEquals(java.util.Map.of("x", 150L, "y", 50L, "z", 50L), ConcurrentCounter.count(batches));
    }

    @Test void boundedBlockingQueueMovesEverythingOnce() throws Exception {
        var q = new BoundedBlockingQueue<Integer>(8);
        int n = 20_000, producers = 4;
        var sum = new java.util.concurrent.atomic.AtomicLong();
        var threads = new ArrayList<Thread>();
        for (int p = 0; p < producers; p++) {
            int base = p * n;
            threads.add(Thread.ofPlatform().start(() -> { try { for (int i = 0; i < n; i++) q.put(base + i); } catch (InterruptedException e) { throw new RuntimeException(e); } }));
        }
        var consumer = Thread.ofPlatform().start(() -> { try { for (int i = 0; i < n * producers; i++) sum.addAndGet(q.take()); } catch (InterruptedException e) { throw new RuntimeException(e); } });
        for (Thread t : threads) t.join();
        consumer.join(20_000);
        long total = (long) n * producers;
        assertEquals(total * (total - 1) / 2, sum.get());
    }

    @Test void quadtreePontosCoincidentes() {
        var q = new Quadtree(new Quadtree.Rect(0, 0, 100, 100));
        for (int i = 0; i < 50; i++) assertTrue(q.insert(new Quadtree.Point(10, 10, "p" + i))); // sem MAX_DEPTH: StackOverflowError
        assertEquals(50, q.query(new Quadtree.Rect(0, 0, 20, 20), new ArrayList<>()).size());
    }
    @Test void quadtree() {
        var q = new Quadtree(new Quadtree.Rect(0, 0, 100, 100));
        var rnd = new Random(5);
        List<Quadtree.Point> all = new ArrayList<>();
        for (int i = 0; i < 2000; i++) { var p = new Quadtree.Point(rnd.nextDouble() * 100, rnd.nextDouble() * 100, "p" + i); all.add(p); assertTrue(q.insert(p)); }
        var r = new Quadtree.Rect(20, 20, 40, 45);
        long expect = all.stream().filter(p -> p.x() >= 20 && p.x() <= 40 && p.y() >= 20 && p.y() <= 45).count();
        assertEquals(expect, q.query(r, new ArrayList<>()).size());
    }
}
