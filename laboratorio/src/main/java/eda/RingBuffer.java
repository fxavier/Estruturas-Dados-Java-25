package eda;

/** Fila circular de capacidade fixa. Sem alocação após construção. */
public final class RingBuffer {
    private final int[] buf;
    private int head, size;

    public RingBuffer(int capacity) { buf = new int[capacity]; }

    // >>> RingBuffer.offer
    public boolean offer(int x) {
        if (size == buf.length) return false;
        buf[(head + size) % buf.length] = x; // cauda = head + size (módulo)
        size++;
        return true;
    }
    public int poll() {
        if (size == 0) throw new java.util.NoSuchElementException();
        int x = buf[head];
        head = (head + 1) % buf.length;
        size--;
        return x;
    }
    // <<<
    public int size() { return size; }
}
