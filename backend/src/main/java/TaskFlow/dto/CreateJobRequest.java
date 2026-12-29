package TaskFlow.dto;

import TaskFlow.enums.JobPriority;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public record CreateJobRequest(

    @NotBlank(message = "Job name is required")
    @Size(max = 255)
    String name,

    String description,

    @NotBlank(message = "Job type is required")
    @Size(max = 255)
    String jobType,

    JobPriority priority,

    String payload,

    @NotNull(message = "Scheduled time is required")
    @FutureOrPresent(message = "Scheduled time cannot be in the past")
    LocalDateTime scheduledAt,

    @Min(value = 0, message = "Retries cannot be negative")
    @Max(value = 10, message = "Maximum 10 retries allowed")
    Integer maxRetries

) {}