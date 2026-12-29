package TaskFlow.controller;

import TaskFlow.entity.JobExecution;
import TaskFlow.service.JobExecutionService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;

@RestController
@RequestMapping("/api/executions")
public class JobExecutionController {

    private final JobExecutionService executionService;

    public JobExecutionController(
            JobExecutionService executionService) {

        this.executionService = executionService;
    }

    // Get all execution records
    @GetMapping
    public ResponseEntity<List<JobExecution>> getAllExecutions() {

        return ResponseEntity.ok(
                executionService.getAllExecutions()
        );
    }

    // Get execution history of a specific job
    @GetMapping("/job/{jobId}")
    public ResponseEntity<List<JobExecution>> getJobHistory(
            @PathVariable("jobId") Long jobId) {

        return ResponseEntity.ok(
                executionService.getJobHistory(jobId)
        );
    }

    // Get execution history of a specific worker
    @GetMapping("/worker/{workerId}")
    public ResponseEntity<List<JobExecution>> getWorkerHistory(
            @PathVariable("workerId") String workerId) {

        return ResponseEntity.ok(
                executionService.getWorkerHistory(workerId)
        );
    }
}