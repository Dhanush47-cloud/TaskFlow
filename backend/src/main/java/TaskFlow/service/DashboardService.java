package TaskFlow.service;

import TaskFlow.enums.JobStatus;
import TaskFlow.repository.JobRepository;
import TaskFlow.repository.JobExecutionRepository;

import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class DashboardService {

    private final JobRepository jobRepository;
    private final JobExecutionRepository executionRepository;

    public DashboardService(
            JobRepository jobRepository,
            JobExecutionRepository executionRepository) {

        this.jobRepository = jobRepository;
        this.executionRepository = executionRepository;
    }

    public Map<String, Object> getStatistics() {

        long totalJobs = jobRepository.count();

        long pendingJobs =
                jobRepository.countByStatus(JobStatus.PENDING);

        long runningJobs =
                jobRepository.countByStatus(JobStatus.RUNNING);

        long completedJobs =
                jobRepository.countByStatus(JobStatus.COMPLETED);

        long failedJobs =
                jobRepository.countByStatus(JobStatus.FAILED);

        long totalExecutions = executionRepository.count();

        long finishedJobs = completedJobs + failedJobs;

        double successRate = finishedJobs == 0
                ? 0.0
                : (completedJobs * 100.0) / finishedJobs;

        Map<String, Object> statistics = new LinkedHashMap<>();

        statistics.put("totalJobs", totalJobs);
        statistics.put("pendingJobs", pendingJobs);
        statistics.put("runningJobs", runningJobs);
        statistics.put("completedJobs", completedJobs);
        statistics.put("failedJobs", failedJobs);
        statistics.put("totalExecutions", totalExecutions);
        statistics.put("successRate",
                Math.round(successRate * 100.0) / 100.0);

        return statistics;
    }
}