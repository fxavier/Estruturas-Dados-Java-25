package eda;

import static org.junit.jupiter.api.Assertions.*;

import java.util.*;
import org.junit.jupiter.api.Test;

class MaisTest {
    @Test void strings() {
        var rnd = new Random(11);
        for (int it = 0; it < 2000; it++) {
            StringBuilder t = new StringBuilder(), p = new StringBuilder();
            for (int i = 0; i < 30; i++) t.append((char) ('a' + rnd.nextInt(3)));
            for (int i = 0, m = 1 + rnd.nextInt(4); i < m; i++) p.append((char) ('a' + rnd.nextInt(3)));
            int expect = t.indexOf(p.toString());
            assertEquals(expect, Strings.indexOfKmp(t.toString(), p.toString()));
            assertEquals(expect, Strings.indexOfRabinKarp(t.toString(), p.toString()));
        }
        assertEquals(3, Strings.longestPalindrome("babad").length());
        assertEquals("bb", Strings.longestPalindrome("cbbd"));
        assertEquals("a", Strings.longestPalindrome("a"));
        assertEquals("", Strings.longestPalindrome(""));
    }

    @Test void bits() {
        assertTrue(Bits.isPowerOfTwo(64)); assertFalse(Bits.isPowerOfTwo(0)); assertFalse(Bits.isPowerOfTwo(6));
        assertEquals(4, Bits.singleNumber(new int[]{2, 2, 1, 4, 1}));
        assertEquals(2, Bits.missingNumber(new int[]{3, 0, 1}));
        assertArrayEquals(new int[]{0, 1, 1, 2, 1, 2}, Bits.countBits(5));
        assertEquals(8, Bits.subsets(new int[]{1, 2, 3}).size());
    }

    @Test void advancedGraphs() {
        int[][] e = {{0, 1, 4}, {0, 2, 5}, {1, 2, -3}, {2, 3, 4}};
        assertArrayEquals(new long[]{0, 4, 1, 5}, AdvancedGraphs.bellmanFord(4, e, 0));
        assertNull(AdvancedGraphs.bellmanFord(3, new int[][]{{0, 1, 1}, {1, 2, -2}, {2, 1, 1}}, 0));
        List<List<Graphs.Edge>> g = new ArrayList<>();
        for (int i = 0; i < 4; i++) g.add(new ArrayList<>());
        int[][] es = {{0, 1, 1}, {1, 2, 2}, {2, 3, 3}, {0, 3, 10}, {0, 2, 5}};
        for (int[] x : es) { g.get(x[0]).add(new Graphs.Edge(x[1], x[2])); g.get(x[1]).add(new Graphs.Edge(x[0], x[2])); }
        assertEquals(6, AdvancedGraphs.prim(g));
        List<List<Integer>> d = List.of(List.of(1), List.of(2), List.of(0, 3), List.of(4), List.of(5), List.of(3));
        int[] c = AdvancedGraphs.scc(d);
        assertEquals(c[0], c[1]); assertEquals(c[1], c[2]); assertEquals(c[3], c[4]); assertEquals(c[4], c[5]);
        assertNotEquals(c[0], c[3]);
    }

    @Test void greedy() {
        assertEquals(3, Greedy.maxNonOverlapping(new int[][]{{1, 2}, {2, 3}, {3, 4}, {1, 3}}));
        assertEquals(224, Greedy.huffmanCost(new int[]{5, 9, 12, 13, 16, 45}));
        assertTrue(Greedy.canJump(new int[]{2, 3, 1, 1, 4}));
        assertFalse(Greedy.canJump(new int[]{3, 2, 1, 0, 4}));
    }

    @Test void backtracking() {
        assertEquals(92, Backtracking.nQueens(8));
        assertEquals(2, Backtracking.nQueens(4));
        assertEquals(List.of(List.of(2, 2, 3), List.of(7)), Backtracking.combinationSum(new int[]{2, 3, 6, 7}, 7));
    }

    @Test void advancedDp() {
        assertEquals(12, AdvancedDp.rob(new int[]{2, 7, 9, 3, 1}));
        assertEquals(2, AdvancedDp.uniquePaths(new int[][]{{0, 0, 0}, {0, 1, 0}, {0, 0, 0}}));
        assertTrue(AdvancedDp.canPartition(new int[]{1, 5, 11, 5}));
        assertFalse(AdvancedDp.canPartition(new int[]{1, 2, 3, 5}));
        assertTrue(AdvancedDp.wordBreak("applepenapple", List.of("apple", "pen")));
        assertFalse(AdvancedDp.wordBreak("catsandog", List.of("cats", "dog", "sand", "and", "cat")));
        assertEquals(80, AdvancedDp.tsp(new int[][]{{0, 10, 15, 20}, {10, 0, 35, 25}, {15, 35, 0, 30}, {20, 25, 30, 0}}));
    }

    @Test void rangeMin() {
        var rnd = new Random(2);
        int[] a = rnd.ints(300, -50, 50).toArray();
        var st = new RangeMin.SparseTable(a);
        for (int it = 0; it < 2000; it++) {
            int l = rnd.nextInt(a.length), r = l + rnd.nextInt(a.length - l);
            int m = Integer.MAX_VALUE;
            for (int i = l; i <= r; i++) m = Math.min(m, a[i]);
            assertEquals(m, st.min(l, r));
        }
        assertArrayEquals(new int[]{3, 3, 5, 5, 6, 7}, RangeMin.slidingMax(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3));
    }

    @Test void sketches() {
        var cm = new Sketches.CountMin(0.001, 0.01);
        Map<String, Integer> truth = new HashMap<>();
        var rnd = new Random(4);
        int n = 50_000;
        for (int i = 0; i < n; i++) {
            String k = "k" + (int) Math.min(5000, Math.abs(rnd.nextGaussian() * 300));
            cm.add(k); truth.merge(k, 1, Integer::sum);
        }
        for (var e : truth.entrySet()) {
            long est = cm.estimate(e.getKey());
            assertTrue(est >= e.getValue(), "nunca subestima");
            assertTrue(est - e.getValue() <= 0.001 * n * 3, "erro limitado");
        }
        List<String> s = new ArrayList<>();
        for (int i = 0; i < 60; i++) s.add("A");
        for (int i = 0; i < 40; i++) s.add("x" + i);
        Collections.shuffle(s, new Random(1));
        assertTrue(Sketches.misraGries(s, 3).containsKey("A"));
    }

    @Test void rateLimiters() {
        long[] now = {0};
        var tb = new RateLimiters.TokenBucket(3, 1, () -> now[0]);
        assertTrue(tb.tryAcquire() && tb.tryAcquire() && tb.tryAcquire());
        assertFalse(tb.tryAcquire());
        now[0] += 1_000_000_000L;
        assertTrue(tb.tryAcquire());
        assertFalse(tb.tryAcquire());
        long[] ms = {0};
        var sw = new RateLimiters.SlidingWindowCounter(10, 1000, () -> ms[0]);
        for (int i = 0; i < 10; i++) assertTrue(sw.tryAcquire());
        assertFalse(sw.tryAcquire());
        ms[0] = 1500;
        int granted = 0;
        for (int i = 0; i < 20; i++) if (sw.tryAcquire()) granted++;
        assertEquals(5, granted);
        ms[0] = 5000;
        assertTrue(sw.tryAcquire());
    }

    @Test void leaderboard() {
        var lb = new Leaderboard();
        lb.setScore("ana", 50); lb.setScore("rui", 70); lb.setScore("eva", 70); lb.setScore("tomas", 10);
        assertEquals(List.of("eva", "rui", "ana"), lb.top(3));
        lb.setScore("ana", 80);
        assertEquals(List.of("ana", "eva", "rui"), lb.top(3));
        assertEquals(1, lb.rank("ana"));
        assertEquals(4, lb.rank("tomas"));
        assertEquals(-1, lb.rank("zé"));
    }
}
