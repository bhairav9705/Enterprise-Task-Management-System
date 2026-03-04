package com.bhairav.SecureTaskManagementAPI.dto;

import com.bhairav.SecureTaskManagementAPI.entity.Task;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data @Builder
public class TaskResponse {
    private Long id;
    private String title;
    private String description;
    private Task.TaskStatus taskStatus;
    private Task.PriorityStatus priorityStatus;
    private LocalDateTime dueDate;
    private boolean overdue;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private Long assignedToUserId;
    private String assignedToUserName;

    private Long assignedByUserId;
    private String assignedByUserName;

    private boolean selfAssigned;
}
