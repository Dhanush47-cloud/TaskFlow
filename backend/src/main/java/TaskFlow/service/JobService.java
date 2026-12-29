package TaskFlow.service;

import TaskFlow.dto.CreateJobRequest;
import TaskFlow.entity.Job;
import TaskFlow.enums.JobStatus;
import TaskFlow.enums.JobPriority;
import TaskFlow.repository.JobRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class JobService {

    private final JobRepository jobRepository;

    public JobService(JobRepository jobRepository) {
        this.jobRepository = jobRepository;
    }

    @Transactional
    public Job createJob(CreateJobRequest request) {

        Job job = new Job();

        job.setName(request.name());
        job.setDescription(request.description());
        job.setJobType(request.jobType());
        job.setPayload(request.payload());
        job.setScheduledAt(request.scheduledAt());

        job.setStatus(JobStatus.PENDING);

        job.setPriority(
            request.priority() != null
                ? request.priority()
                : JobPriority.MEDIUM
        );

        job.setMaxRetries(
            request.maxRetries() != null
                ? request.maxRetries()
                : 3
        );

        job.setRetryCount(0);

        return jobRepository.save(job);
    }

    public List<Job> getAllJobs() {
        return jobRepository.findAllByOrderByCreatedAtDesc();
    }

    public Job getJobById(Long id) {

        return jobRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Job not found with ID: " + id
            ));
    }

    public List<Job> getJobsByStatus(JobStatus status) {
        return jobRepository.findByStatus(status);
    }

    public List<Job> getJobsByPriority(JobPriority priority) {
        return jobRepository.findByPriority(priority);
    }

    public long getTotalJobs() {
        return jobRepository.count();
    }

    public long countJobsByStatus(JobStatus status) {
        return jobRepository.countByStatus(status);
    }
}