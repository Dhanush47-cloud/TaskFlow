package TaskFlow.service;

import TaskFlow.entity.Job;
import TaskFlow.entity.JobExecution;
import TaskFlow.enums.JobStatus;
import TaskFlow.repository.JobExecutionRepository;
import TaskFlow.repository.JobRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

@Service
public class JobExecutionService {

    private final JobExecutionRepository executionRepository;
    private final JobRepository jobRepository;

    public JobExecutionService(
            JobExecutionRepository executionRepository,
            JobRepository jobRepository) {

        this.executionRepository = executionRepository;
        this.jobRepository = jobRepository;
    }

    // Atomically claim a job and create execution history
    @Transactional
    public JobExecution claimAndStartExecution(
            Long jobId,
            String workerId) {

        int claimed = jobRepository.claimJob(
                jobId,
                JobStatus.PENDING,
                JobStatus.RUNNING,
                LocalDateTime.now(),
                workerId
        );

        if (claimed == 0) {
            return null;
        }

        Job job = jobRepository
                .findById(jobId)
                .orElseThrow();

        return startExecution(job);
    }

    // Record the start of a job execution
    @Transactional
    public JobExecution startExecution(Job job) {

        JobExecution execution = new JobExecution();

        execution.setJobId(job.getId());
        execution.setWorkerId(job.getWorkerId());

        execution.setAttemptNumber(
                job.getRetryCount() + 1
        );

        execution.setStatus(JobStatus.RUNNING);
        execution.setStartedAt(LocalDateTime.now());

        return executionRepository.save(execution);
    }

    // Record successful execution
    @Transactional
    public void completeExecution(Long executionId) {

        finishExecution(
                executionId,
                JobStatus.COMPLETED,
                null
        );
    }

    // Record failed execution
    @Transactional
    public void failExecution(
            Long executionId,
            String errorMessage) {

        finishExecution(
                executionId,
                JobStatus.FAILED,
                errorMessage
        );
    }

    // Update execution history and duration
    private void finishExecution(
            Long executionId,
            JobStatus status,
            String errorMessage) {

        JobExecution execution = executionRepository
                .findById(executionId)
                .orElseThrow(() ->
                    new IllegalArgumentException(
                        "Execution not found: " + executionId
                    )
                );

        LocalDateTime completedAt = LocalDateTime.now();

        execution.setStatus(status);
        execution.setCompletedAt(completedAt);
        execution.setErrorMessage(errorMessage);

        long duration = Duration.between(
                execution.getStartedAt(),
                completedAt
        ).toMillis();

        execution.setExecutionTimeMs(duration);

        executionRepository.save(execution);
    }

    // Retrieve execution history for a job
    public List<JobExecution> getJobHistory(Long jobId) {

        return executionRepository
                .findByJobIdOrderByAttemptNumberAsc(jobId);
    }

    // Retrieve execution history for a worker
    public List<JobExecution> getWorkerHistory(
            String workerId) {

        return executionRepository
                .findByWorkerIdOrderByStartedAtDesc(workerId);
    }

    // Retrieve all execution records
    public List<JobExecution> getAllExecutions() {

        return executionRepository
                .findAllByOrderByStartedAtDesc();
    }

    // Transactional finalization with stale worker protection
    @Transactional
    public boolean finalizeJobExecution(
            Job job,
            Long executionId,
            boolean successful) {

        Job currentJob = jobRepository
                .findByIdForUpdate(job.getId())
                .orElse(null);

        JobExecution execution = executionRepository
                .findById(executionId)
                .orElse(null);

        // Reject invalid or outdated execution attempts
        if (currentJob == null ||
                execution == null ||
                currentJob.getStatus() != JobStatus.RUNNING ||
                execution.getStatus() != JobStatus.RUNNING ||
                !Objects.equals(
                        execution.getJobId(),
                        currentJob.getId()) ||
                !Objects.equals(
                        currentJob.getWorkerId(),
                        execution.getWorkerId()) ||
                currentJob.getRetryCount() + 1
                        != execution.getAttemptNumber()) {

            return false;
        }

        // Update execution history
        if (successful) {

            finishExecution(
                    executionId,
                    JobStatus.COMPLETED,
                    null
            );

        } else {

            finishExecution(
                    executionId,
                    JobStatus.FAILED,
                    job.getErrorMessage()
            );
        }

        // Update the locked job within the same transaction
        currentJob.setStatus(job.getStatus());
        currentJob.setRetryCount(job.getRetryCount());
        currentJob.setScheduledAt(job.getScheduledAt());
        currentJob.setCompletedAt(job.getCompletedAt());
        currentJob.setErrorMessage(job.getErrorMessage());
        currentJob.setUpdatedAt(LocalDateTime.now());

        jobRepository.save(currentJob);

        return true;
    }
}