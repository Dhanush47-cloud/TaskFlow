package TaskFlow.controller;

import TaskFlow.dto.CreateJobRequest;
import TaskFlow.entity.Job;
import TaskFlow.enums.JobStatus;
import TaskFlow.enums.JobPriority;
import TaskFlow.service.JobService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @PostMapping
    public ResponseEntity<Job> createJob(
            @Valid @RequestBody CreateJobRequest request) {

        Job job = jobService.createJob(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(job);
    }

    @GetMapping
    public List<Job> getAllJobs() {
        return jobService.getAllJobs();
    }

    @GetMapping("/{id}")
    public Job getJobById(@PathVariable Long id) {
        return jobService.getJobById(id);
    }

    @GetMapping("/status/{status}")
    public List<Job> getJobsByStatus(
            @PathVariable JobStatus status) {

        return jobService.getJobsByStatus(status);
    }

    @GetMapping("/priority/{priority}")
    public List<Job> getJobsByPriority(
            @PathVariable JobPriority priority) {

        return jobService.getJobsByPriority(priority);
    }

    @GetMapping("/stats")
    public Map<String, Long> getJobStats() {

        Map<String, Long> stats = new LinkedHashMap<>();

        stats.put("total", jobService.getTotalJobs());

        for (JobStatus status : JobStatus.values()) {
            stats.put(
                status.name().toLowerCase(java.util.Locale.ROOT),
                jobService.countJobsByStatus(status)
            );
        }

        return stats;
    }
}