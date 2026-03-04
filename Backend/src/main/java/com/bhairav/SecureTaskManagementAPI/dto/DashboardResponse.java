package com.bhairav.SecureTaskManagementAPI.dto;

import lombok.Builder;
import lombok.Data;

@Data @Builder
public class DashboardResponse {
    private long totalTasks;
    private long todo;
    private long inProgress;
    private long overdue;
    private long completed;
}