package TaskFlow.scheduler;

import TaskFlow.entity.Job;
import TaskFlow.enums.JobStatus;
import TaskFlow.repository.JobRepository;
import TaskFlow.worker.JobWorker;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.core.task.TaskRejectedException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Comparator;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class JobScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(JobScheduler.class);

    private final JobRepository jobRepository;
    private final JobWorker jobWorker;
    private final ThreadPoolTaskExecutor jobExecutor;

    private final Set<Long> activeJobs =
            ConcurrentHashMap.newKeySet();

    public JobScheduler(
            JobRepository jobRepository,
            JobWorker jobWorker,
            @Qualifier("jobExecutor")
            ThreadPoolTaskExecutor jobExecutor) {

        this.jobRepository = jobRepository;
        this.jobWorker = jobWorker;
        this.jobExecutor = jobExecutor;
    }

    @Scheduled(fixedDelay = 5000)
    public void checkScheduledJobs() {

        List<Job> jobs =
                jobRepository
                .findByStatusAndScheduledAtLessThanEqual(
                        JobStatus.PENDING,
                        LocalDateTime.now()
                );

        jobs.sort(
            Comparator.comparing(Job::getPriority)
                .reversed()
                .thenComparing(Job::getScheduledAt)
                .thenComparing(Job::getId)
        );

        for (Job job : jobs) {

            Long jobId = job.getId();

            if (!activeJobs.add(jobId)) {
                continue;
            }

            try {

                jobExecutor.execute(() -> {
                    try {
                        jobWorker.executeJob(jobId);
                    } finally {
                        activeJobs.remove(jobId);
                    }
                });

                logger.info(
                    "Job submitted to worker: ID={}",
                    jobId
                );

            } catch (TaskRejectedException e) {

                activeJobs.remove(jobId);

                // All workers are busy.
                // Remaining jobs stay pending in MySQL.
                break;
            }
        }
    }
}