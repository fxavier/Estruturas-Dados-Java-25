package eda;

public final class ListAlgos {
    private ListAlgos() {}

    // >>> ListAlgos.reverse
    public static ListNode reverse(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode next = cur.next; // 1) guardar o resto antes de partir a ligação
            cur.next = prev;          // 2) inverter a seta
            prev = cur;               // 3) avançar prev
            cur = next;               // 4) avançar cur
        }
        return prev;
    }
    // <<<

    // >>> ListAlgos.hasCycle
    /** Floyd: se há ciclo, o rápido apanha o lento. O(n) tempo, O(1) espaço. */
    public static boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
    // <<<

    // >>> ListAlgos.mergeTwo
    public static ListNode mergeTwo(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy; // sentinela evita casos especiais da cabeça
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; }   // <= mantém a estabilidade
            else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;
        return dummy.next;
    }
    // <<<

    // >>> ListAlgos.removeNthFromEnd
    public static ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head), lead = dummy, lag = dummy;
        for (int i = 0; i < n; i++) lead = lead.next;  // lead avança n passos
        while (lead.next != null) { lead = lead.next; lag = lag.next; }
        lag.next = lag.next.next;                      // lag está no nó anterior ao alvo
        return dummy.next;
    }
    // <<<

    // >>> ListAlgos.isPalindrome
    public static boolean isPalindrome(ListNode head) {
        if (head == null || head.next == null) return true;
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode second = reverse(slow);             // segunda metade invertida
        ListNode a = head, b = second;
        boolean ok = true;
        while (b != null) {                          // b é a mais curta (ou igual)
            if (a.val != b.val) { ok = false; break; }
            a = a.next; b = b.next;
        }
        reverse(second);                             // repor a lista original
        return ok;
    }
    // <<<
}
