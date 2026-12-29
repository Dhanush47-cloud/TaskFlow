package TaskFlow.scheduler;

import TaskFlow.service.JobRecoveryService;

import org.springframework.stereotype.Component;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
@ConditionalOnProperty(
        name = "taskflow.recovery.enabled",
        havingValue = "true"
)
public class JobRecoveryScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(JobRecoveryScheduler.class);

    private final JobRecoveryService recoveryService;

    public JobRecoveryScheduler(
            JobRecoveryService recoveryService) {

        this.recoveryService = recoveryService;
    }

    @Scheduled(
        fixedDelayString = "${taskflow.recovery.interval-ms:15000}"
    )
    public void recoverStaleJobs() {

        for (Long jobId : recoveryService.findStaleJobIds()) {

            try {

                boolean recovered =
                        recoveryService.recoverJob(jobId);

                if (recovered) {
                    logger.warn(
                        "Automatically recovered job ID={}",
                        jobId
                    );
                }

            } catch (Exception e) {

                logger.error(
                    "Recovery failed for job ID={}",
                    jobId,
                    e
                );
            }
        }
    }
}