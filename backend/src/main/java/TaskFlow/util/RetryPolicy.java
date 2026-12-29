
package TaskFlow.util;

public final class RetryPolicy {

    private static final long BASE_DELAY_SECONDS = 5;
    private static final long MAX_DELAY_SECONDS = 300;

    private RetryPolicy() {
    }

    public static long calculateDelay(int retryCount) {

        if (retryCount < 1) {
            throw new IllegalArgumentException(
                "Retry count must be at least 1"
            );
        }

        long delay = BASE_DELAY_SECONDS;

        for (int i = 1; i < retryCount; i++) {

            delay = Math.min(
                delay * 2,
                MAX_DELAY_SECONDS
            );

            if (delay == MAX_DELAY_SECONDS) {
                break;
            }
        }

        return delay;
    }
}
