package TaskFlow.repository;

import TaskFlow.entity.Job;
import TaskFlow.enums.JobStatus;
import TaskFlow.enums.JobPriority;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {

    List<Job> findByStatus(JobStatus status);

    List<Job> findByPriority(JobPriority priority);

    List<Job> findByJobType(String jobType);

    List<Job> findByStatusAndScheduledAtLessThanEqual(
            JobStatus status,
            LocalDateTime scheduledAt
    );

    List<Job> findAllByOrderByCreatedAtDesc();

    long countByStatus(JobStatus status);

    // Atomic job claiming for distributed workers
    @Modifying
    @Transactional
    @Query("""
        UPDATE Job j
        SET j.status = :running,
            j.startedAt = :now,
            j.updatedAt = :now,
            j.workerId = :workerId
        WHERE j.id = :id
        AND j.status = :pending
        AND j.scheduledAt <= :now
        """)
    int claimJob(
            @Param("id") Long id,
            @Param("pending") JobStatus pending,
            @Param("running") JobStatus running,
            @Param("now") LocalDateTime now,
            @Param("workerId") String workerId
    );

    // Find potentially stuck running jobs
    List<Job> findByStatusAndStartedAtBefore(
            JobStatus status,
            LocalDateTime cutoffTime
    );

    // Lock a job during crash recovery
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT j FROM Job j WHERE j.id = :id")
    Optional<Job> findByIdForUpdate(
            @Param("id") Long id
    );
}