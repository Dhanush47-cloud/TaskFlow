package TaskFlow.service;

import TaskFlow.entity.Job;
import TaskFlow.enums.JobStatus;
import TaskFlow.repository.JobRepository;
import TaskFlow.util.RetryPolicy;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class JobRecoveryService {

    private static final Logger logger =
            LoggerFactory.getLogger(JobRecoveryService.class);

    private final JobRepository jobRepository;
    private final JobExecutionService executionService;

    @Value("${taskflow.recovery.timeout-seconds:60}")
    private long timeoutSeconds;

    public JobRecoveryService(
            JobRepository jobRepository,
            JobExecutionService executionService) {

        this.jobRepository = jobRepository;
        this.executionService = executionService;
    }

    // Find jobs that have exceeded the execution timeout
    public List<Long> findStaleJobIds() {

        LocalDateTime cutoffTime =
                LocalDateTime.now().minusSeconds(timeoutSeconds);

        return jobRepository
                .findByStatusAndStartedAtBefore(
                        JobStatus.RUNNING,
                        cutoffTime
                )
                .stream()
                .map(Job::getId)
                .toList();
    }

    // Recover a stuck job safely
    @Transactional
    public boolean recoverJob(Long jobId) {

        Job job = jobRepository
                .findByIdForUpdate(jobId)
                .orElse(null);

        LocalDateTime now = LocalDateTime.now();

        if (job == null ||
                job.getStatus() != JobStatus.RUNNING ||
                job.getStartedAt() == null ||
                !job.getStartedAt().isBefore(
                        now.minusSeconds(timeoutSeconds))) {

            return false;
        }

        String errorMessage =
                "Execution timed out. Possible worker crash.";

        // Mark unfinished execution history as failed
        executionService.getJobHistory(jobId)
                .stream()
                .filter(execution ->
                        execution.getStatus() == JobStatus.RUNNING)
                .forEach(execution ->
                        executionService.failExecution(
                                execution.getId(),
                                errorMessage
                        )
                );

        job.setErrorMessage(errorMessage);

        if (job.getRetryCount() < job.getMaxRetries()) {

            int nextRetry = job.getRetryCount() + 1;

            long delay =
                    RetryPolicy.calculateDelay(nextRetry);

            job.setRetryCount(nextRetry);
            job.setStatus(JobStatus.PENDING);
            job.setScheduledAt(now.plusSeconds(delay));
            job.setStartedAt(null);
            job.setCompletedAt(null);
            job.setWorkerId(null);

            logger.warn(
                    "Recovered stale job ID={}. Retry {}/{} scheduled",
                    jobId,
                    nextRetry,
                    job.getMaxRetries()
            );

        } else {

            job.setStatus(JobStatus.FAILED);
            job.setCompletedAt(now);

            logger.error(
                    "Job ID={} permanently failed after recovery",
                    jobId
            );
        }

        job.setUpdatedAt(now);
        jobRepository.save(job);

        return true;
    }
}