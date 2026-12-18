import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

class LostUpdate {
    static class Counter {
        volatile int value;
        synchronized void increment() { value++; }
    }

    static int trial(boolean fixed) throws Exception {
        Counter counter = new Counter();
        CyclicBarrier start = new CyclicBarrier(2);
        CyclicBarrier bothRead = new CyclicBarrier(2);
        AtomicReference<Throwable> error = new AtomicReference<>();
        Runnable worker = () -> {
            try {
                start.await(5, TimeUnit.SECONDS);
                if (fixed) {
                    counter.increment();
                } else {
                    int snapshot = counter.value;
                    bothRead.await(5, TimeUnit.SECONDS);
                    counter.value = snapshot + 1;
                }
            } catch (Throwable failure) {
                error.compareAndSet(null, failure);
            }
        };
        Thread a = new Thread(worker, "worker-A");
        Thread b = new Thread(worker, "worker-B");
        a.setDaemon(true);
        b.setDaemon(true);
        a.start(); b.start();
        a.join(12000); b.join(12000);
        if (a.isAlive() || b.isAlive()) {
            a.interrupt(); b.interrupt();
            throw new AssertionError("worker did not finish");
        }
        if (error.get() != null) throw new AssertionError("worker failed", error.get());
        return counter.value;
    }

    public static void main(String[] args) throws Exception {
        int rounds = args.length == 0 ? 100 : Integer.parseInt(args[0]);
        if (rounds < 1 || rounds > 10000) throw new IllegalArgumentException("rounds 1..10000");
        for (int i = 0; i < rounds; i++) {
            int buggy = trial(false), fixed = trial(true);
            if (buggy != 1 || fixed != 2) throw new AssertionError("round " + i + ": " + buggy + "/" + fixed);
        }
        System.out.printf("JDK %s; %s; %d rounds: buggy=1, fixed=2 in every round%n",
                System.getProperty("java.version"), System.getProperty("os.arch"), rounds);
    }
}
