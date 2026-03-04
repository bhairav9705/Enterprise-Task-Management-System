package com.bhairav.SecureTaskManagementAPI.dto;

import com.bhairav.SecureTaskManagementAPI.entity.Task;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TaskRequest {
    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Task status is required")
    private Task.TaskStatus taskStatus;

    @NotNull(message = "Priority status is required")
    private Task.PriorityStatus priorityStatus;

    private LocalDateTime dueDate;

    private Long assignedToUserId;
}