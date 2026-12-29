package TaskFlow.repository;

import TaskFlow.entity.JobExecution;
import TaskFlow.enums.JobStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobExecutionRepository
        extends JpaRepository<JobExecution, Long> {

    List<JobExecution> findByJobIdOrderByAttemptNumberAsc(
            Long jobId
    );

    List<JobExecution> findByWorkerIdOrderByStartedAtDesc(
            String workerId
    );

    List<JobExecution> findByStatusOrderByStartedAtDesc(
            JobStatus status
    );

    List<JobExecution> findAllByOrderByStartedAtDesc();

    long countByJobId(Long jobId);

    long countByWorkerId(String workerId);
}