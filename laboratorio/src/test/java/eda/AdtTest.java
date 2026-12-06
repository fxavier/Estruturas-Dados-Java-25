package eda;

import static org.junit.jupiter.api.Assertions.*;

import eda.adt.*;
import eda.adt.AvlTree;   // imports explícitos: o pacote eda tem classes didácticas com o mesmo nome
import eda.adt.UnionFind;
import java.util.*;
import org.junit.jupiter.api.Test;

/** Testa as estruturas genéricas de eda.adt, em regra contra as equivalentes de java.util com operações aleatórias. */
class AdtTest {
    private static <E> List<E> toList(Iterable<E> it) { List<E> out = new ArrayList<>(); it.forEach(out::add); return out; }

    /** A mesma bateria para as duas implementações de ListADT: é para isso que serve a interface. */
    private static void checkList(ListADT<Integer> mine) {
        var ref = new ArrayList<Integer>(); var rnd = new Random(1);
        for (int it = 0; it < 5000; it++) {
            int op = rnd.nextInt(7), v = rnd.nextInt(50);
            switch (op) {
                case 0, 1 -> { mine.add(v); ref.add(v); }
                case 2 -> { int i = rnd.nextInt(ref.size() + 1); mine.add(i, v); ref.add(i, v); }
                case 3 -> { if (!ref.isEmpty()) { int i = rnd.nextInt(ref.size()); assertEquals(ref.remove(i), mine.removeAt(i)); } }
                case 4 -> assertEquals(ref.remove((Integer) v), mine.remove((Integer) v));
                case 5 -> { if (!ref.isEmpty()) { int i = rnd.nextInt(ref.size()); assertEquals(ref.set(i, v), mine.set(i, v)); assertEquals(ref.get(i), mine.get(i)); } }
                default -> { assertEquals(ref.indexOf(v), mine.indexOf(v)); assertEquals(ref.contains(v), mine.contains(v)); }
            }
            assertEquals(ref.size(), mine.size());
        }
        assertEquals(ref, toList(mine));
        assertThrows(IndexOutOfBoundsException.class, () -> mine.get(mine.size()));
        assertThrows(IndexOutOfBoundsException.class, () -> mine.add(-1, 0));
        mine.add(null); assertTrue(mine.contains(null)); assertTrue(mine.remove(null));
        mine.clear(); assertTrue(mine.isEmpty()); assertFalse(mine.iterator().hasNext());
    }

    @Test void listas() {
        checkList(new DynamicArrayList<>());
        checkList(new DynamicArrayList<>(0));
        checkList(new LinkedDeque<>());
        var l = DynamicArrayList.of(1, 2, 3);
        assertEquals("[1, 2, 3]", l.toString());
        assertThrows(ConcurrentModificationException.class, () -> { for (int x : l) l.add(x); });
        ListADT<Number> nums = new DynamicArrayList<>();
        nums.addAll(l); // Iterable<? extends Number> aceita ListADT<Integer>
        assertEquals(4, nums.size()); // 3 + o elemento acrescentado antes de o iterador falhar
    }

    @Test void pilhaFilaDeque() {
        StackADT<String> s = new ArrayStack<>();
        s.push("a"); s.push("b"); s.push("c");
        assertEquals(List.of("c", "b", "a"), toList(s));
        assertEquals("c", s.peek()); assertEquals("c", s.pop()); assertEquals(2, s.size());
        s.clear(); assertThrows(NoSuchElementException.class, s::pop); assertThrows(NoSuchElementException.class, s::peek);

        QueueADT<Integer> q = new RingQueue<>(); var ref = new ArrayDeque<Integer>(); var rnd = new Random(2);
        for (int it = 0; it < 5000; it++) { // dá várias voltas ao anel e força redimensionamentos
            if (rnd.nextInt(5) < 3) { q.enqueue(it); ref.addLast(it); }
            else if (!ref.isEmpty()) { assertEquals(ref.peekFirst(), q.front()); assertEquals(ref.pollFirst(), q.dequeue()); }
            assertEquals(ref.size(), q.size());
        }
        assertEquals(new ArrayList<>(ref), toList(q));
        q.clear(); assertThrows(NoSuchElementException.class, q::dequeue);

        DequeADT<Integer> d = new LinkedDeque<>(); ref.clear();
        for (int it = 0; it < 5000; it++) {
            switch (rnd.nextInt(6)) {
                case 0, 1 -> { d.addFirst(it); ref.addFirst(it); }
                case 2, 3 -> { d.addLast(it); ref.addLast(it); }
                case 4 -> { if (!ref.isEmpty()) { assertEquals(ref.peekFirst(), d.peekFirst()); assertEquals(ref.pollFirst(), d.removeFirst()); } }
                default -> { if (!ref.isEmpty()) { assertEquals(ref.peekLast(), d.peekLast()); assertEquals(ref.pollLast(), d.removeLast()); } }
            }
        }
        assertEquals(new ArrayList<>(ref), toList(d));
        assertThrows(NoSuchElementException.class, () -> new LinkedDeque<Integer>().removeLast());
    }

    /** Chave com hashCode constante: tudo colide, e o mapa tem de continuar correcto. */
    private record Bad(int id) { @Override public int hashCode() { return 7; } }

    private static void checkMap(MapADT<Integer, String> mine, Map<Integer, String> ref) {
        var rnd = new Random(3);
        for (int it = 0; it < 20000; it++) {
            int k = rnd.nextInt(400); String v = "v" + it;
            switch (rnd.nextInt(4)) {
                case 0, 1 -> assertEquals(ref.put(k, v), mine.put(k, v));
                case 2 -> assertEquals(ref.remove(k), mine.remove(k));
                default -> { assertEquals(ref.get(k), mine.get(k)); assertEquals(ref.containsKey(k), mine.containsKey(k)); assertEquals(ref.getOrDefault(k, "x"), mine.getOrDefault(k, "x")); }
            }
            assertEquals(ref.size(), mine.size());
        }
        var seen = new HashMap<Integer, String>();
        for (var e : mine) assertNull(seen.put(e.key(), e.value()));
        assertEquals(ref, seen);
        assertEquals(ref.size(), mine.keys().size()); assertEquals(ref.size(), mine.values().size());
        assertNull(mine.get(null)); assertFalse(mine.containsKey(null));
        assertThrows(NullPointerException.class, () -> mine.put(null, "x"));
        mine.put(1, null); assertTrue(mine.containsKey(1)); assertNull(mine.get(1)); assertEquals("x", mine.getOrDefault(-5, "x"));
        mine.clear(); assertTrue(mine.isEmpty());
    }

    @Test void mapaDeHash() {
        checkMap(new ChainedHashMap<>(), new HashMap<>());
        MapADT<Bad, Integer> m = new ChainedHashMap<>();
        for (int i = 0; i < 200; i++) m.put(new Bad(i), i);
        for (int i = 0; i < 200; i += 2) assertEquals(i, m.remove(new Bad(i)));
        assertEquals(100, m.size());
        for (int i = 0; i < 200; i++) assertEquals(i % 2 == 1 ? (Integer) i : null, m.get(new Bad(i)));
        assertNull(new ChainedHashMap<String, Integer>().get(42)); // chave de outro tipo: simplesmente não existe
    }

    @Test void conjunto() {
        SetADT<Integer> a = new ChainedHashSet<>(), b = new ChainedHashSet<>();
        for (int i = 0; i < 10; i++) { assertTrue(a.add(i)); assertFalse(a.add(i)); }
        for (int i = 5; i < 15; i++) b.add(i);
        assertEquals(15, ChainedHashSet.union(a, b).size());
        assertEquals(Set.of(5, 6, 7, 8, 9), new HashSet<>(toList(ChainedHashSet.intersection(a, b))));
        assertEquals(Set.of(0, 1, 2, 3, 4), new HashSet<>(toList(ChainedHashSet.difference(a, b))));
        SetADT<Double> d = new ChainedHashSet<>(); d.add(0.5);
        SetADT<Number> u = ChainedHashSet.union(a, d); // Integer ∪ Double → Number
        assertEquals(11, u.size()); assertTrue(u.contains(0.5));
        assertTrue(a.remove(3)); assertFalse(a.remove(3)); assertFalse(a.contains(3)); assertEquals(9, a.size());
    }

    @Test void heap() {
        var rnd = new Random(4); PriorityQueueADT<Integer> h = BinaryHeap.minHeap(); var ref = new PriorityQueue<Integer>();
        for (int it = 0; it < 10000; it++) {
            if (rnd.nextInt(3) > 0) { int v = rnd.nextInt(1000); h.offer(v); ref.offer(v); }
            else if (!ref.isEmpty()) { assertEquals(ref.peek(), h.peek()); assertEquals(ref.poll(), h.poll()); }
            assertEquals(ref.size(), h.size());
        }
        var data = new ArrayList<Integer>(); for (int i = 0; i < 500; i++) data.add(rnd.nextInt(100));
        var built = BinaryHeap.heapify(data, Comparator.<Integer>reverseOrder());
        var out = new ArrayList<Integer>(); while (!built.isEmpty()) out.add(built.poll());
        data.sort(Comparator.reverseOrder()); assertEquals(data, out);
        BinaryHeap<String> mx = BinaryHeap.maxHeap(); mx.offer("a"); mx.offer("c"); mx.offer("b"); assertEquals("c", mx.poll());
        // Comparator<? super E>: um comparador de Object serve a um heap de String
        Comparator<Object> byHash = Comparator.comparingInt(Object::hashCode);
        new BinaryHeap<String>(byHash).offer("x");
        assertThrows(NoSuchElementException.class, () -> BinaryHeap.<Integer>minHeap().poll());
        assertThrows(NullPointerException.class, () -> BinaryHeap.<Integer>minHeap().offer(null));
    }

    @Test void mapaOrdenadoAvl() {
        checkMap(AvlTreeMap.natural(), new TreeMap<>());
        var rnd = new Random(5); AvlTreeMap<Integer, Integer> t = AvlTreeMap.natural(); var ref = new TreeMap<Integer, Integer>();
        assertThrows(NoSuchElementException.class, t::firstKey);
        for (int it = 0; it < 20000; it++) {
            int k = rnd.nextInt(600);
            if (rnd.nextInt(3) > 0) assertEquals(ref.put(k, it), t.put(k, it)); else assertEquals(ref.remove(k), t.remove(k));
            int probe = rnd.nextInt(620) - 10;
            assertEquals(ref.floorKey(probe), t.floorKey(probe)); assertEquals(ref.ceilingKey(probe), t.ceilingKey(probe));
            assertEquals(ref.lowerKey(probe), t.lowerKey(probe)); assertEquals(ref.higherKey(probe), t.higherKey(probe));
            if (!ref.isEmpty()) { assertEquals(ref.firstKey(), t.firstKey()); assertEquals(ref.lastKey(), t.lastKey()); }
        }
        assertEquals(new ArrayList<>(ref.keySet()), toList(t.keys()));   // iteração por ordem de chave
        assertEquals(new ArrayList<>(ref.values()), toList(t.values()));
        AvlTreeMap<Integer, Integer> seq = AvlTreeMap.natural();
        for (int i = 0; i < 100_000; i++) seq.put(i, i);                 // inserção ordenada: o pior caso de uma BST simples
        assertTrue(seq.height() <= 1.45 * (Math.log(100_002) / Math.log(2)), "altura " + seq.height());
        var desc = new AvlTreeMap<String, Integer>(Comparator.reverseOrder());
        desc.put("a", 1); desc.put("c", 3); desc.put("b", 2);
        assertEquals(List.of("c", "b", "a"), toList(desc.keys()));
    }

    @Test void grafo() {
        GraphADT<String> g = AdjacencyGraph.undirected();
        g.addEdge("A", "B"); g.addEdge("A", "C", 2.5); g.addEdge("B", "D"); g.addEdge("C", "D"); g.addEdge("D", "E"); g.addVertex("Z");
        assertEquals(6, g.size()); assertEquals(5, g.edgeCount()); assertFalse(g.isDirected());
        assertTrue(g.hasEdge("C", "A")); assertEquals(2.5, g.weight("C", "A")); assertFalse(g.hasEdge("A", "D"));
        g.addEdge("A", "B", 9); assertEquals(5, g.edgeCount()); assertEquals(9, g.weight("B", "A")); // actualizar não duplica
        var bfs = toList(g.bfs("A"));
        assertEquals("A", bfs.get(0)); assertEquals(Set.of("B", "C"), Set.copyOf(bfs.subList(1, 3))); assertEquals("D", bfs.get(3)); assertEquals("E", bfs.get(4));
        var dfs = toList(g.dfs("A"));
        assertEquals("A", dfs.get(0)); assertEquals(Set.of("A", "B", "C", "D", "E"), Set.copyOf(dfs)); assertEquals(5, dfs.size());
        assertEquals(List.of("Z"), toList(g.bfs("Z")));
        assertThrows(NoSuchElementException.class, () -> g.bfs("?")); assertThrows(NoSuchElementException.class, () -> g.weight("A", "E"));
        assertTrue(g.removeEdge("D", "E")); assertFalse(g.removeEdge("D", "E")); assertEquals(4, g.edgeCount());
        assertTrue(g.removeVertex("D")); assertFalse(g.contains("D")); assertEquals(2, g.edgeCount()); assertFalse(g.hasEdge("B", "D"));
        assertEquals(Set.of("A", "B", "C", "E", "Z"), Set.copyOf(toList(g)));

        GraphADT<Integer> d = AdjacencyGraph.directed();
        d.addEdge(1, 2); d.addEdge(2, 3); d.addEdge(3, 1); d.addEdge(3, 3); d.addEdge(4, 3);
        assertTrue(d.hasEdge(1, 2)); assertFalse(d.hasEdge(2, 1)); assertEquals(5, d.edgeCount());
        assertEquals(List.of(1, 2, 3), toList(d.bfs(1)));
        assertTrue(d.removeVertex(3)); assertEquals(1, d.edgeCount()); // sobra só 1 → 2
        d.clear(); assertTrue(d.isEmpty()); assertEquals(0, d.edgeCount());
    }

    @Test void algoritmosGenericos() {
        var rnd = new Random(6);
        for (ListADT<Integer> l : List.<ListADT<Integer>>of(new DynamicArrayList<>(), new LinkedDeque<>())) {
            var ref = new ArrayList<Integer>();
            for (int i = 0; i < 300; i++) { int v = rnd.nextInt(100); l.add(v); ref.add(v); }
            assertEquals(Collections.max(ref), Algorithms.max(l));
            Algorithms.reverse(l); Collections.reverse(ref); assertEquals(ref, toList(l));
            Algorithms.sort(l); Collections.sort(ref); assertEquals(ref, toList(l));
            for (int probe = -1; probe <= 100; probe++) {
                int got = Algorithms.binarySearch(l, probe, Comparator.<Integer>naturalOrder()), exp = Collections.binarySearch(ref, probe);
                if (exp >= 0) assertEquals(probe, l.get(got)); else assertEquals(exp, got);
            }
        }
        record P(String nome, int idade) {}
        ListADT<P> ps = DynamicArrayList.of(new P("Ana", 30), new P("Rui", 25), new P("Eva", 30), new P("Ivo", 25));
        Algorithms.sort(ps, Comparator.comparingInt(P::idade)); // estável: Rui antes de Ivo, Ana antes de Eva
        assertEquals(List.of("Rui", "Ivo", "Ana", "Eva"), toList(Algorithms.map(ps, P::nome)));
        assertEquals(2, Algorithms.filter(ps, p -> p.idade() > 26).size());
        assertEquals("Rui", Algorithms.max(ps, Comparator.comparing(P::nome)).nome());
        ListADT<Object> objs = Algorithms.map(ps, p -> p); // Function<? super T, ? extends R>
        assertEquals(4, objs.size());
        assertThrows(NoSuchElementException.class, () -> Algorithms.max(new DynamicArrayList<Integer>()));
    }

    @Test void metodosComplementares() {
        var rnd = new Random(7);
        for (ListADT<Integer> l : List.<ListADT<Integer>>of(new DynamicArrayList<>(), new LinkedDeque<>())) {
            assertThrows(NoSuchElementException.class, l::getFirst); assertThrows(NoSuchElementException.class, l::getLast);
            var ref = new ArrayList<Integer>();
            for (int i = 0; i < 200; i++) { int v = rnd.nextInt(20); l.add(v); ref.add(v); }
            assertEquals(ref.getFirst(), l.getFirst()); assertEquals(ref.getLast(), l.getLast());
            for (int v = -1; v <= 20; v++) assertEquals(ref.lastIndexOf(v), l.lastIndexOf(v));
            assertEquals(ref.subList(10, 50), toList(l.subList(10, 50))); assertEquals(0, l.subList(5, 5).size());
            assertThrows(IndexOutOfBoundsException.class, () -> l.subList(3, 2));
            assertEquals(ref.removeIf(x -> x % 3 == 0), l.removeIf(x -> x % 3 == 0)); assertEquals(ref, toList(l));
            assertFalse(l.removeIf(x -> x > 100)); assertTrue(l.removeIf(x -> true)); assertTrue(l.isEmpty());
        }
        StackADT<String> s = new ArrayStack<>(); s.push("a"); s.push("b"); s.push("c");
        assertEquals(1, s.search("c")); assertEquals(3, s.search("a")); assertEquals(-1, s.search("z"));
        QueueADT<Integer> q = new RingQueue<>();
        assertThrows(NoSuchElementException.class, q::back);
        for (int i = 0; i < 40; i++) { q.enqueue(i); assertEquals(i, q.back()); if (i % 3 == 0) q.dequeue(); }

        MapADT<String, ListADT<Integer>> porZona = new ChainedHashMap<>();
        porZona.computeIfAbsent("Polana", k -> new DynamicArrayList<>()).add(1);
        porZona.computeIfAbsent("Polana", k -> new DynamicArrayList<>()).add(2);
        assertEquals(2, porZona.get("Polana").size());
        MapADT<String, Integer> m = new ChainedHashMap<>();
        assertNull(m.putIfAbsent("a", 1)); assertEquals(1, m.putIfAbsent("a", 9)); assertEquals(1, m.get("a"));
        assertTrue(m.containsValue(1)); assertFalse(m.containsValue(9));
        MapADT<Object, Number> wide = new ChainedHashMap<>();
        wide.putAll(m); assertEquals(1, wide.get("a")); // MapADT<? extends K, ? extends V>

        SetADT<Integer> set = new ChainedHashSet<>();
        assertTrue(set.addAll(List.of(1, 2, 3))); assertFalse(set.addAll(List.of(1, 2)));
        assertTrue(set.containsAll(List.of(1, 3))); assertFalse(set.containsAll(List.of(1, 4)));
        assertTrue(set.removeAll(List.of(1, 9))); assertFalse(set.removeAll(List.of(9))); assertEquals(2, set.size());

        PriorityQueueADT<Integer> pq = BinaryHeap.minHeap();
        pq.offerAll(List.of(5, 1, 4, 1, 3)); assertEquals(List.of(1, 1, 3, 4, 5), toList(pq.drain())); assertTrue(pq.isEmpty());
    }

    /** A mesma bateria para a árvore simples e para a AVL. */
    private static void checkTree(TreeADT<Integer> t, boolean balanced) {
        assertThrows(NoSuchElementException.class, t::min); assertThrows(NoSuchElementException.class, t::root);
        assertThrows(NoSuchElementException.class, t::removeMax); assertEquals(0, t.height()); assertTrue(t.isBalanced());
        for (int v : new int[]{50, 30, 70, 20, 40, 60, 80}) assertTrue(t.insert(v));
        assertFalse(t.insert(40)); assertEquals(7, t.size());
        assertEquals(List.of(20, 30, 40, 50, 60, 70, 80), toList(t.inOrder()));
        assertEquals(List.of(50, 30, 20, 40, 70, 60, 80), toList(t.preOrder()));
        assertEquals(List.of(20, 40, 30, 60, 80, 70, 50), toList(t.postOrder()));
        assertEquals(List.of(50, 30, 70, 20, 40, 60, 80), toList(t.levelOrder()));
        assertEquals(List.of(20, 30, 40, 50, 60, 70, 80), toList(t)); // Iterable: por ordem
        assertEquals(50, t.root()); assertEquals(3, t.height()); assertEquals(4, t.leafCount()); assertTrue(t.isBalanced());
        assertEquals(0, t.depth(50)); assertEquals(2, t.depth(20)); assertEquals(-1, t.depth(99));
        assertEquals(30, t.lowestCommonAncestor(20, 40)); assertEquals(50, t.lowestCommonAncestor(20, 60)); assertEquals(30, t.lowestCommonAncestor(30, 20));
        assertThrows(NoSuchElementException.class, () -> t.lowestCommonAncestor(20, 99));
        assertTrue(t.remove(50)); assertEquals(60, t.root()); assertFalse(t.remove(50)); // dois filhos: sobe o sucessor
        assertEquals(20, t.removeMin()); assertEquals(80, t.removeMax()); assertEquals(List.of(30, 40, 60, 70), toList(t.inOrder()));
        assertFalse(t.contains(null)); assertThrows(NullPointerException.class, () -> t.insert(null));
        t.clear(); assertTrue(t.isEmpty());

        var ref = new TreeSet<Integer>(); var rnd = new Random(8);
        for (int it = 0; it < 20000; it++) {
            int v = rnd.nextInt(500), probe = rnd.nextInt(520) - 10;
            if (rnd.nextInt(3) > 0) assertEquals(ref.add(v), t.insert(v)); else assertEquals(ref.remove(v), t.remove(v));
            assertEquals(ref.contains(probe), t.contains(probe)); assertEquals(ref.size(), t.size());
            assertEquals(ref.floor(probe), t.floor(probe)); assertEquals(ref.ceiling(probe), t.ceiling(probe));
            assertEquals(ref.lower(probe), t.predecessor(probe)); assertEquals(ref.higher(probe), t.successor(probe));
            if (!ref.isEmpty()) { assertEquals(ref.first(), t.min()); assertEquals(ref.last(), t.max()); }
            if (balanced && it % 500 == 0) assertTrue(t.isBalanced());
        }
        assertEquals(new ArrayList<>(ref), toList(t.inOrder()));
        assertEquals(ref.size(), t.preOrder().size()); assertEquals(ref.size(), t.postOrder().size()); assertEquals(ref.size(), t.levelOrder().size());
        assertEquals(t.root(), t.preOrder().get(0)); assertEquals(t.root(), t.levelOrder().get(0)); assertEquals(t.root(), t.postOrder().getLast());
        // inserir a pré-ordem numa árvore simples reconstrói exactamente a mesma forma
        TreeADT<Integer> copy = BinarySearchTree.natural();
        for (int v : t.preOrder()) copy.insert(v);
        assertEquals(toList(t.levelOrder()), toList(copy.levelOrder())); assertEquals(t.height(), copy.height()); assertEquals(t.leafCount(), copy.leafCount());
    }

    @Test void arvores() {
        checkTree(BinarySearchTree.natural(), false);
        checkTree(AvlTree.natural(), true);
        TreeADT<Integer> bst = BinarySearchTree.natural(), avl = AvlTree.natural();
        for (int i = 0; i < 1000; i++) { bst.insert(i); avl.insert(i); }   // já ordenados: o pior caso da árvore simples
        assertEquals(1000, bst.height()); assertFalse(bst.isBalanced()); assertEquals(1, bst.leafCount());
        assertEquals(10, avl.height()); assertTrue(avl.isBalanced()); assertEquals(toList(bst), toList(avl));
        for (int i = 1000; i < 100_000; i++) avl.insert(i);
        assertTrue(avl.height() <= 1.45 * (Math.log(100_002) / Math.log(2)), "altura " + avl.height());
        for (int i = 0; i < 100_000; i += 2) assertTrue(avl.remove(i));
        assertTrue(avl.isBalanced()); assertEquals(50_000, avl.size()); assertEquals(1, avl.min()); assertEquals(3, avl.successor(1));
        TreeADT<String> desc = new AvlTree<>(Comparator.reverseOrder());
        desc.insert("a"); desc.insert("c"); desc.insert("b");
        assertEquals(List.of("c", "b", "a"), toList(desc)); assertEquals("c", desc.min());
        assertFalse(desc.toString().isBlank());
    }

    @Test void trie() {
        TrieADT<Integer> t = new TrieMap<>(); var ref = new TreeMap<String, Integer>(); var rnd = new Random(9);
        for (int it = 0; it < 20000; it++) {
            var sb = new StringBuilder(); for (int i = 0, n = rnd.nextInt(5); i < n; i++) sb.append((char) ('a' + rnd.nextInt(3)));
            String k = sb.toString(), prefix = k.substring(0, rnd.nextInt(k.length() + 1));
            switch (rnd.nextInt(4)) {
                case 0, 1 -> assertEquals(ref.put(k, it), t.put(k, it));
                case 2 -> assertEquals(ref.remove(k), t.remove(k));
                default -> { assertEquals(ref.get(k), t.get(k)); assertEquals(ref.containsKey(k), t.containsKey(k)); assertEquals(ref.containsKey(k), t.contains(k)); }
            }
            assertEquals(ref.size(), t.size());
            var expect = ref.keySet().stream().filter(x -> x.startsWith(prefix)).toList();
            assertEquals(expect.size(), t.countWithPrefix(prefix)); assertEquals(!expect.isEmpty(), t.startsWith(prefix));
            if (it % 50 == 0) {
                assertEquals(expect, toList(t.keysWithPrefix(prefix)));
                String text = k + "abc", best = null;
                for (int len = 0; len <= text.length(); len++) if (ref.containsKey(text.substring(0, len))) best = text.substring(0, len);
                assertEquals(best, t.longestPrefixOf(text));
            }
        }
        assertEquals(new ArrayList<>(ref.keySet()), toList(t)); // ordem alfabética
        for (String k : new ArrayList<>(ref.keySet())) t.remove(k);
        assertTrue(t.isEmpty()); assertFalse(t.startsWith("")); assertFalse(t.startsWith("a")); assertNull(t.longestPrefixOf("abc"));
        t.put("pizza", 1); t.put("pizzaria", 2); t.put("piri-piri", 3); t.put("", 0);
        assertEquals(List.of("pizza", "pizzaria"), toList(t.keysWithPrefix("piz"))); assertEquals("pizza", t.longestPrefixOf("pizzas")); assertEquals("", t.longestPrefixOf("x"));
        assertFalse(t.containsKey("piz")); assertTrue(t.startsWith("piz")); assertFalse(t.contains(42));
        assertThrows(NullPointerException.class, () -> t.put(null, 1));
    }

    @Test void unionFind() {
        int n = 300; DisjointSetADT<Integer> uf = new UnionFind<>(); int[] label = new int[n]; var rnd = new Random(10);
        for (int i = 0; i < n; i++) { assertTrue(uf.makeSet(i)); label[i] = i; }
        assertFalse(uf.makeSet(0)); assertEquals(n, uf.setCount()); assertEquals(n, uf.size());
        for (int it = 0; it < 2000; it++) {
            int a = rnd.nextInt(n), b = rnd.nextInt(n);
            if (rnd.nextInt(3) == 0) {
                boolean merged = label[a] != label[b];
                assertEquals(merged, uf.union(a, b));
                if (merged) { int from = label[b], to = label[a]; for (int i = 0; i < n; i++) if (label[i] == from) label[i] = to; }
            }
            assertEquals(label[a] == label[b], uf.connected(a, b));
            int la = label[a]; assertEquals(Arrays.stream(label).filter(x -> x == la).count(), uf.setSize(a));
        }
        assertEquals(Arrays.stream(label).distinct().count(), uf.setCount());
        DisjointSetADT<String> zonas = new UnionFind<>();
        for (String z : List.of("Polana", "Sommerschield", "Matola", "Machava")) zonas.makeSet(z);
        zonas.union("Polana", "Sommerschield"); zonas.union("Matola", "Machava");
        assertTrue(zonas.connected("Polana", "Sommerschield")); assertFalse(zonas.connected("Polana", "Matola")); assertEquals(2, zonas.setCount());
        assertTrue(zonas.contains("Matola")); assertEquals(4, toList(zonas).size());
        assertThrows(NoSuchElementException.class, () -> zonas.find("Beira"));
    }

    @Test void algoritmosDeGrafos() {
        var rnd = new Random(11); int n = 14;
        for (int round = 0; round < 30; round++) { // Dijkstra contra Floyd-Warshall em grafos aleatórios
            GraphADT<Integer> g = round % 2 == 0 ? AdjacencyGraph.directed() : AdjacencyGraph.undirected();
            double[][] d = new double[n][n];
            for (int i = 0; i < n; i++) { g.addVertex(i); Arrays.fill(d[i], Double.POSITIVE_INFINITY); d[i][i] = 0; }
            for (int e = 0; e < 25; e++) {
                int a = rnd.nextInt(n), b = rnd.nextInt(n); double w = 1 + rnd.nextInt(9);
                if (a == b) continue;
                g.addEdge(a, b, w); d[a][b] = w; if (!g.isDirected()) d[b][a] = w;
            }
            for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
            for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) {
                assertEquals(d[i][j], g.distance(i, j)); assertEquals(d[i][j] < Double.POSITIVE_INFINITY, g.hasPath(i, j));
                var path = toList(g.shortestPath(i, j));
                if (d[i][j] == Double.POSITIVE_INFINITY) { assertTrue(path.isEmpty()); continue; }
                assertEquals(i, path.getFirst()); assertEquals(j, path.getLast());
                double sum = 0; for (int k = 1; k < path.size(); k++) sum += g.weight(path.get(k - 1), path.get(k));
                assertEquals(d[i][j], sum);
            }
        }
        GraphADT<String> dag = AdjacencyGraph.directed(); // dependências entre tarefas
        dag.addEdge("massa", "forno"); dag.addEdge("molho", "forno"); dag.addEdge("forno", "caixa"); dag.addEdge("caixa", "entrega"); dag.addVertex("factura");
        var order = toList(dag.topologicalOrder()); assertEquals(6, order.size());
        for (String u : dag) for (String w : dag.neighbors(u)) assertTrue(order.indexOf(u) < order.indexOf(w));
        assertFalse(dag.hasCycle()); assertEquals(1, dag.degree("massa")); assertEquals(0, dag.degree("entrega"));
        dag.addEdge("entrega", "massa");
        assertTrue(dag.hasCycle()); assertThrows(IllegalStateException.class, dag::topologicalOrder);
        assertThrows(UnsupportedOperationException.class, dag::componentCount);

        GraphADT<Integer> u = AdjacencyGraph.undirected();
        u.addEdge(1, 2); u.addEdge(2, 3); u.addEdge(4, 5); u.addVertex(6);
        assertEquals(3, u.componentCount()); assertFalse(u.hasCycle()); assertEquals(2, u.degree(2));
        assertThrows(UnsupportedOperationException.class, u::topologicalOrder);
        u.addEdge(3, 1); assertTrue(u.hasCycle()); assertEquals(3, u.componentCount());
        assertFalse(u.hasPath(1, 4)); assertTrue(u.hasPath(6, 6)); assertThrows(NoSuchElementException.class, () -> u.hasPath(1, 99));
        u.addEdge(5, 6, -1); assertThrows(IllegalStateException.class, () -> u.distance(4, 6));
    }
}
