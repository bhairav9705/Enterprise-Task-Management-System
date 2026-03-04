package com.bhairav.SecureTaskManagementAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bhairav.SecureTaskManagementAPI.entity.CompletedTask;

import java.util.List;

public interface CompletedTaskRepository extends JpaRepository<CompletedTask, Long> {
    List<CompletedTask> findByAssignedToUserId(Long userId);
    List<CompletedTask> findByAssignedByUserId(Long userId);
}
