package com.bhairav.SecureTaskManagementAPI.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity @Data @Builder
@NoArgsConstructor @AllArgsConstructor
@Table(name = "completed_tasks")
public class CompletedTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String description;
    private Task.PriorityStatus priorityStatus;

    private LocalDateTime dueDate;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;

    private Long assignedToUserId;
    private String assignedToUserName;

    private Long assignedByUserId;
    private String assignedByUserName;

    private Long approvedByUserId;
    private String approvedByUserName;

    private boolean selfAssigned;
}
