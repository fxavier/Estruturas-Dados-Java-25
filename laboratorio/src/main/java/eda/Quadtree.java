package eda;

import java.util.ArrayList;
import java.util.List;

/** Quadtree de pontos: pesquisa por região em ~O(log n + k) para dados bem distribuídos. */
public final class Quadtree {
    public record Point(double x, double y, String id) {}
    public record Rect(double x0, double y0, double x1, double y1) {
        boolean contains(Point p) { return p.x() >= x0 && p.x() <= x1 && p.y() >= y0 && p.y() <= y1; }
        boolean intersects(Rect o) { return x0 <= o.x1 && o.x0 <= x1 && y0 <= o.y1 && o.y0 <= y1; }
    }
    private static final int CAP = 4, MAX_DEPTH = 32;
    private final Rect bounds;
    private final int depth;
    private final List<Point> pts = new ArrayList<>();
    private Quadtree[] kids;

    public Quadtree(Rect bounds) { this(bounds, 0); }
    private Quadtree(Rect bounds, int depth) { this.bounds = bounds; this.depth = depth; }

    // >>> Quadtree.core
    public boolean insert(Point p) {
        if (!bounds.contains(p)) return false;
        if (kids == null) {
            // MAX_DEPTH: pontos coincidentes nunca se separam; sem limite, subdividir seria recursão infinita
            if (pts.size() < CAP || depth == MAX_DEPTH) { pts.add(p); return true; }
            subdivide();
        }
        for (Quadtree k : kids) if (k.insert(p)) return true;
        return false;
    }
    private void subdivide() {
        double mx = (bounds.x0() + bounds.x1()) / 2, my = (bounds.y0() + bounds.y1()) / 2;
        kids = new Quadtree[]{
            new Quadtree(new Rect(bounds.x0(), bounds.y0(), mx, my), depth + 1), new Quadtree(new Rect(mx, bounds.y0(), bounds.x1(), my), depth + 1),
            new Quadtree(new Rect(bounds.x0(), my, mx, bounds.y1()), depth + 1), new Quadtree(new Rect(mx, my, bounds.x1(), bounds.y1()), depth + 1)};
        for (Point q : pts) for (Quadtree k : kids) if (k.insert(q)) break;
        pts.clear();
    }
    public List<Point> query(Rect r, List<Point> out) {
        if (!bounds.intersects(r)) return out;       // poda: região disjunta, ignorar a subárvore
        for (Point p : pts) if (r.contains(p)) out.add(p);
        if (kids != null) for (Quadtree k : kids) k.query(r, out);
        return out;
    }
    // <<<
}
