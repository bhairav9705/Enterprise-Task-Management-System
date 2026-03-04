package com.bhairav.SecureTaskManagementAPI.controller;

import com.bhairav.SecureTaskManagementAPI.dto.DashboardResponse;
import com.bhairav.SecureTaskManagementAPI.dto.TaskRequest;
import com.bhairav.SecureTaskManagementAPI.dto.TaskResponse;
import com.bhairav.SecureTaskManagementAPI.entity.CompletedTask;
import com.bhairav.SecureTaskManagementAPI.entity.TaskHistory;
import com.bhairav.SecureTaskManagementAPI.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
@Slf4j
public class TaskController {

    private final TaskService taskService;

    @GetMapping("/get")
    ResponseEntity<List<TaskResponse>> getTasks() {
        return new ResponseEntity<>(taskService.getAllTasks(), HttpStatus.OK);
    }

    @GetMapping("/get/{id}")
    ResponseEntity<TaskResponse> getTaskById(@PathVariable Long id) {
        return new ResponseEntity<>(taskService.getTaskById(id), HttpStatus.OK);
    }

    @PostMapping("/create")
    ResponseEntity<TaskResponse> createTask(@Valid @RequestBody TaskRequest taskRequest) {
        return new ResponseEntity<>(taskService.createTask(taskRequest), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    ResponseEntity<TaskResponse> updateTask(@PathVariable Long id, @RequestBody TaskRequest taskRequest) {
        return new ResponseEntity<>(taskService.updateTask(id, taskRequest), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    ResponseEntity<?> deleteById(@PathVariable Long id) {
        taskService.deleteTaskById(id);
        return new ResponseEntity<>("Task deleted successfully", HttpStatus.OK);
    }

    @GetMapping("/{id}/history")
    ResponseEntity<List<TaskHistory>> getTaskHistory(@PathVariable Long id) {
        return new ResponseEntity<>(taskService.getTaskHistory(id), HttpStatus.OK);
    }

    @GetMapping("/completed")
    ResponseEntity<List<CompletedTask>> getCompletedTasks() {
        return new ResponseEntity<>(taskService.getCompletedTasks(), HttpStatus.OK);
    }

    @GetMapping("/dashboard")
    ResponseEntity<DashboardResponse> getDashboard() {
        return new ResponseEntity<>(taskService.getDashboard(), HttpStatus.OK);
    }
}