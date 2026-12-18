import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

class LostUpdate {
    static class Counter {
        volatile int value;
        synchronized void increment() { value++; }

        void incrementRacy(CyclicBarrier afterRead) throws Exception {
            int snapshot = value;
            if (afterRead != null) afterRead.await(5, TimeUnit.SECONDS);
            value = snapshot + 1;
        }
    }

    // A single start barrier per trial permits concurrent contention. Only the
    // controlled trial adds a barrier between the read and write.
    static int trial(boolean fixed, int workers, int iterations, boolean forced) throws Exception {
        if (forced && (workers != 2 || iterations != 1)) {
            throw new IllegalArgumentException("forced trial requires two single increments");
        }
        Counter counter = new Counter();
        CyclicBarrier start = new CyclicBarrier(workers);
        CyclicBarrier bothRead = forced && !fixed ? new CyclicBarrier(workers) : null;
        AtomicReference<Throwable> error = new AtomicReference<>();
        Thread[] threads = new Thread[workers];
        Runnable worker = () -> {
            try {
                start.await(5, TimeUnit.SECONDS);
                for (int i = 0; i < iterations; i++) {
                    if (Thread.currentThread().isInterrupted()) throw new InterruptedException();
                    if (fixed) counter.increment();
                    else counter.incrementRacy(bothRead);
                }
            } catch (Throwable failure) {
                error.compareAndSet(null, failure);
            }
        };
        for (int i = 0; i < workers; i++) {
            threads[i] = new Thread(worker, "worker-" + i);
            threads[i].setDaemon(true);
        }
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(20);
        try {
            for (Thread t : threads) t.start();
            for (Thread t : threads) {
                long remaining = deadline - System.nanoTime();
                if (remaining > 0) t.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(remaining)));
                if (t.isAlive()) throw new AssertionError("worker timeout: " + t.getName());
            }
            if (error.get() != null) throw new AssertionError("worker failed", error.get());
            return counter.value;
        } finally {
            for (Thread t : threads) if (t.isAlive()) t.interrupt();
        }
    }

    static void controlled(int rounds) throws Exception {
        for (int i = 0; i < rounds; i++) {
            int buggy = trial(false, 2, 1, true), fixed = trial(true, 2, 1, true);
            if (buggy != 1 || fixed != 2) throw new AssertionError("round " + i + ": " + buggy + "/" + fixed);
        }
        System.out.printf("Controlled: %d rounds: buggy=1, fixed=2 in every round%n", rounds);
    }

    static void stress(int rounds) throws Exception {
        int totalBuggyFailures = 0;
        for (int workers : new int[]{2, 4, 8}) {
            for (int iterations : new int[]{10_000, 50_000}) {
                int expected = Math.multiplyExact(workers, iterations);
                int failures = 0, min = expected, max = 0;
                for (int i = 0; i < rounds; i++) {
                    // Alternate run order to avoid always warming one path first.
                    boolean fixedFirst = (i % 2 != 0);
                    int first = trial(fixedFirst, workers, iterations, false);
                    int second = trial(!fixedFirst, workers, iterations, false);
                    int buggy = fixedFirst ? second : first;
                    int fixed = fixedFirst ? first : second;
                    if (buggy < 1 || buggy > expected) throw new AssertionError("invalid buggy result: " + buggy);
                    if (fixed != expected) throw new AssertionError("fixed invariant failed: " + fixed + "/" + expected);
                    if (buggy != expected) failures++;
                    min = Math.min(min, buggy);
                    max = Math.max(max, buggy);
                }
                totalBuggyFailures += failures;
                System.out.printf("Stress: workers=%d iterations/worker=%d rounds=%d expected=%d buggy-range=%d..%d buggy-invariant-failures=%d/%d fixed-invariant-failures=0/%d errors=0 timeouts=0%n",
                        workers, iterations, rounds, expected, min, max, failures, rounds, rounds);
            }
        }
        System.out.printf("Stress summary: buggy-invariant-failures=%d/%d fixed-invariant-failures=0/%d errors=0 timeouts=0%n",
                totalBuggyFailures, rounds * 6, rounds * 6);
        if (totalBuggyFailures == 0) {
            System.out.println("No spontaneous lost update observed in this run; the forced counterexample remains decisive.");
        }
    }

    public static void main(String[] args) throws Exception {
        boolean stress = args.length > 0 && args[0].equals("stress");
        int rounds = args.length == 0 ? 100 : stress
                ? (args.length == 1 ? 5 : Integer.parseInt(args[1])) : Integer.parseInt(args[0]);
        if (args.length > (stress ? 2 : 1) || rounds < 1 || rounds > (stress ? 100 : 10000)) {
            throw new IllegalArgumentException("Usage: LostUpdate [controlled-rounds 1..10000] | stress [rounds 1..100]");
        }
        System.out.printf("JDK %s; %s; %s; %d available processors%n",
                System.getProperty("java.version"), System.getProperty("os.arch"),
                System.getProperty("java.vm.name"), Runtime.getRuntime().availableProcessors());
        if (stress) stress(rounds);
        else controlled(rounds);
    }
}
