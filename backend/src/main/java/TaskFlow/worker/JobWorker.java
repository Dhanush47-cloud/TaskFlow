package TaskFlow.worker;

import TaskFlow.entity.Job;
import TaskFlow.entity.JobExecution;
import TaskFlow.enums.JobStatus;
import TaskFlow.repository.JobRepository;
import TaskFlow.service.JobExecutionService;
import TaskFlow.util.RetryPolicy;

import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.Objects;

@Component
public class JobWorker {

    private static final Logger logger =
            LoggerFactory.getLogger(JobWorker.class);

    private final JobRepository jobRepository;
    private final JobExecutionService executionService;

    @Value("${taskflow.worker.id}")
    private String workerId;

    public JobWorker(
            JobRepository jobRepository,
            JobExecutionService executionService) {

        this.jobRepository = jobRepository;
        this.executionService = executionService;
    }

    public void executeJob(Long jobId) {

        // Atomically claim job and create execution history
        JobExecution execution =
                executionService.claimAndStartExecution(
                        jobId,
                        workerId
                );

        if (execution == null) {
            return;
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow();

        // Verify that the claimed attempt is still current
        if (job.getStatus() != JobStatus.RUNNING ||
                !Objects.equals(job.getWorkerId(), workerId) ||
                job.getRetryCount() + 1
                        != execution.getAttemptNumber()) {

            logger.warn(
                    "Worker={} | Outdated claim ignored. Job ID={}",
                    workerId,
                    jobId
            );

            return;
        }

        logger.info(
                "Worker={} | Executing job: ID={}, Name={}, Attempt={}",
                workerId,
                job.getId(),
                job.getName(),
                execution.getAttemptNumber()
        );

        boolean interrupted = false;
        Exception failure = null;

        try {

            switch (job.getJobType()) {

                case "REPORT_GENERATION" -> {
                    logger.info("Simulating report generation...");
                    Thread.sleep(3000);
                }

                case "EMAIL_NOTIFICATION" -> {
                    logger.info("Simulating email notification...");
                    Thread.sleep(2000);
                }

                case "DATA_PROCESSING" -> {
                    logger.info("Simulating data processing...");
                    Thread.sleep(4000);
                }

                case "RETRY_TEST" -> {
                    Thread.sleep(1000);

                    if (job.getRetryCount() < 2) {
                        throw new RuntimeException(
                            "Simulated temporary server failure"
                        );
                    }
                }

                case "FAILURE_TEST" -> {
                    Thread.sleep(1000);

                    throw new RuntimeException(
                        "Simulated persistent server failure"
                    );
                }

                // Distributed worker crash recovery test
                case "CRASH_TEST" -> {

                    if (job.getRetryCount() == 0) {

                        logger.info(
                            "Simulating long-running job..."
                        );

                        Thread.sleep(30000);

                    } else {

                        logger.info(
                            "Executing recovered job..."
                        );

                        Thread.sleep(1000);
                    }
                }

                default -> throw new IllegalArgumentException(
                        "Unsupported job type: " + job.getJobType()
                );
            }

            job.setStatus(JobStatus.COMPLETED);
            job.setErrorMessage(null);
            job.setCompletedAt(LocalDateTime.now());

        } catch (InterruptedException e) {

            interrupted = true;
            failure = e;
            handleFailure(job, e, true);

        } catch (IllegalArgumentException e) {

            failure = e;
            handleFailure(job, e, false);

        } catch (Exception e) {

            failure = e;
            handleFailure(job, e, true);
        }

        try {

            // Save job status and execution history atomically
            boolean finalized =
                    executionService.finalizeJobExecution(
                            job,
                            execution.getId(),
                            failure == null
                    );

            // Reject results from outdated workers
            if (!finalized) {

                logger.warn(
                    "Worker={} | Stale execution ignored. Job ID={}, Execution ID={}",
                    workerId,
                    jobId,
                    execution.getId()
                );

                return;
            }

            logger.info(
                    "Worker={} | Job ID={} | Execution ID={} | Status={}",
                    workerId,
                    jobId,
                    execution.getId(),
                    job.getStatus()
            );

        } finally {

            if (interrupted) {
                Thread.currentThread().interrupt();
            }
        }
    }

    private void handleFailure(
            Job job,
            Exception exception,
            boolean retryable) {

        String message = exception.getMessage();

        if (message == null) {
            message = exception.getClass().getSimpleName();
        }

        job.setErrorMessage(message);

        int currentRetries = job.getRetryCount();

        if (retryable &&
                currentRetries < job.getMaxRetries()) {

            int nextRetry = currentRetries + 1;

            long delay =
                    RetryPolicy.calculateDelay(nextRetry);

            job.setRetryCount(nextRetry);
            job.setStatus(JobStatus.PENDING);

            job.setScheduledAt(
                    LocalDateTime.now().plusSeconds(delay)
            );

            job.setCompletedAt(null);

            logger.warn(
                    "Worker={} | Job ID={} failed. Retry {}/{} scheduled in {} seconds",
                    workerId,
                    job.getId(),
                    nextRetry,
                    job.getMaxRetries(),
                    delay
            );

        } else {

            job.setStatus(JobStatus.FAILED);
            job.setCompletedAt(LocalDateTime.now());

            logger.error(
                    "Worker={} | Job permanently failed: ID={}",
                    workerId,
                    job.getId(),
                    exception
            );
        }
    }
}