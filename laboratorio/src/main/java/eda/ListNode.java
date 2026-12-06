package eda;

public final class ListNode {
    public int val;
    public ListNode next;
    public ListNode(int val) { this.val = val; }
    public ListNode(int val, ListNode next) { this.val = val; this.next = next; }

    public static ListNode of(int... xs) {
        ListNode dummy = new ListNode(0), t = dummy;
        for (int x : xs) { t.next = new ListNode(x); t = t.next; }
        return dummy.next;
    }
    public int[] toArray() {
        var out = new java.util.ArrayList<Integer>();
        for (ListNode n = this; n != null; n = n.next) out.add(n.val);
        return out.stream().mapToInt(Integer::intValue).toArray();
    }
}
