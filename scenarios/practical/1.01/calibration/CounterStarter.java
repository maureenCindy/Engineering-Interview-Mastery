// Candidate starter: intentionally incorrect for concurrent increment.
// The sequential smoke check establishes the local execution path only.
class CounterStarter {
    volatile int count;

    void increment() {
        count++;
    }

    public static void main(String[] args) {
        CounterStarter counter = new CounterStarter();
        counter.increment();
        if (counter.count != 1) throw new AssertionError("Sequential smoke check failed");
        System.out.println("Sequential smoke check: expected=1 observed=1");
        // Candidate: implement the controlled and concurrent stress harness yourself.
    }
}
