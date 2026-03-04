package com.bhairav.SecureTaskManagementAPI.service;

import com.bhairav.SecureTaskManagementAPI.dto.DashboardResponse;
import com.bhairav.SecureTaskManagementAPI.dto.TaskRequest;
import com.bhairav.SecureTaskManagementAPI.dto.TaskResponse;
import com.bhairav.SecureTaskManagementAPI.entity.CompletedTask;
import com.bhairav.SecureTaskManagementAPI.entity.Task;
import com.bhairav.SecureTaskManagementAPI.entity.TaskHistory;
import com.bhairav.SecureTaskManagementAPI.entity.User;
import com.bhairav.SecureTaskManagementAPI.repository.CompletedTaskRepository;
import com.bhairav.SecureTaskManagementAPI.repository.TaskHistoryRepository;
import com.bhairav.SecureTaskManagementAPI.repository.TaskRepository;
import com.bhairav.SecureTaskManagementAPI.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final CompletedTaskRepository completedTaskRepository;
    private final TaskHistoryRepository taskHistoryRepository;

    private User getLoggedInUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private TaskResponse toResponse(Task task) {
        boolean overdue = task.getDueDate() != null
                && task.getDueDate().isBefore(LocalDateTime.now())
                && task.getTaskStatus() != Task.TaskStatus.DONE;
        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .taskStatus(overdue ? Task.TaskStatus.OVERDUE : task.getTaskStatus())
                .priorityStatus(task.getPriorityStatus())
                .dueDate(task.getDueDate())
                .overdue(overdue)
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .assignedToUserId(task.getUser().getId())
                .assignedToUserName(task.getUser().getName())
                .assignedByUserId(task.getAssignedBy().getId())
                .assignedByUserName(task.getAssignedBy().getName())
                .selfAssigned(task.getUser().getId().equals(task.getAssignedBy().getId()))
                .build();
    }

    private void saveHistory(Task task, String oldStatus, String newStatus, User changedBy) {
        taskHistoryRepository.save(TaskHistory.builder()
                .taskId(task.getId())
                .taskTitle(task.getTitle())
                .oldStatus(oldStatus)
                .newStatus(newStatus)
                .changedByUserId(changedBy.getId())
                .changedByUserName(changedBy.getName())
                .build());
    }

    public TaskResponse createTask(TaskRequest taskRequest) {
        User loggedInUser = getLoggedInUser();
        boolean isAdmin = loggedInUser.getRole() == User.Role.ROLE_ADMIN;

        User assignedTo;
        if (isAdmin && taskRequest.getAssignedToUserId() != null) {
            assignedTo = userRepository.findById(taskRequest.getAssignedToUserId())
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + taskRequest.getAssignedToUserId()));
        } else {
            assignedTo = loggedInUser;
        }

        Task task = Task.builder()
                .title(taskRequest.getTitle())
                .description(taskRequest.getDescription())
                .taskStatus(taskRequest.getTaskStatus())
                .priorityStatus(taskRequest.getPriorityStatus())
                .dueDate(taskRequest.getDueDate())
                .user(assignedTo)
                .assignedBy(loggedInUser)
                .build();

        Task saved = taskRepository.save(task);
        saveHistory(saved, null, saved.getTaskStatus().name(), loggedInUser);
        return toResponse(saved);
    }

    public TaskResponse getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
        User loggedInUser = getLoggedInUser();
        boolean isAdmin = loggedInUser.getRole() == User.Role.ROLE_ADMIN;

        if (!isAdmin && !task.getUser().getId().equals(loggedInUser.getId()))
            throw new RuntimeException("Access denied: this task does not belong to you");

        return toResponse(task);
    }

    public List<TaskResponse> getAllTasks() {
        User loggedInUser = getLoggedInUser();
        boolean isAdmin = loggedInUser.getRole() == User.Role.ROLE_ADMIN;

        List<Task> tasks = isAdmin
                ? taskRepository.findAll()
                : taskRepository.findByUserId(loggedInUser.getId());

        return tasks.stream().map(this::toResponse).toList();
    }

    public TaskResponse updateTask(Long id, TaskRequest taskRequest) {
        Task existingTask = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
        User loggedInUser = getLoggedInUser();
        boolean isAdmin = loggedInUser.getRole() == User.Role.ROLE_ADMIN;

        if (!isAdmin && !existingTask.getUser().getId().equals(loggedInUser.getId()))
            throw new RuntimeException("Access denied: this task does not belong to you");

        // only admin/manager can set DONE
        if (taskRequest.getTaskStatus() == Task.TaskStatus.DONE && !isAdmin)
            throw new RuntimeException("Access denied: only the assigned manager can mark a task as DONE");

        String oldStatus = existingTask.getTaskStatus().name();

        if (taskRequest.getTitle() != null) existingTask.setTitle(taskRequest.getTitle());
        if (taskRequest.getDescription() != null) existingTask.setDescription(taskRequest.getDescription());
        if (taskRequest.getTaskStatus() != null) existingTask.setTaskStatus(taskRequest.getTaskStatus());
        if (taskRequest.getPriorityStatus() != null) existingTask.setPriorityStatus(taskRequest.getPriorityStatus());
        if (taskRequest.getDueDate() != null) existingTask.setDueDate(taskRequest.getDueDate());

        Task saved = taskRepository.save(existingTask);

        // log history if status changed
        if (!oldStatus.equals(saved.getTaskStatus().name()))
            saveHistory(saved, oldStatus, saved.getTaskStatus().name(), loggedInUser);

        // if marked DONE, archive to completed_tasks
        if (saved.getTaskStatus() == Task.TaskStatus.DONE) {
            completedTaskRepository.save(CompletedTask.builder()
                    .title(saved.getTitle())
                    .description(saved.getDescription())
                    .priorityStatus(saved.getPriorityStatus())
                    .dueDate(saved.getDueDate())
                    .createdAt(saved.getCreatedAt())
                    .completedAt(LocalDateTime.now())
                    .assignedToUserId(saved.getUser().getId())
                    .assignedToUserName(saved.getUser().getName())
                    .assignedByUserId(saved.getAssignedBy().getId())
                    .assignedByUserName(saved.getAssignedBy().getName())
                    .approvedByUserId(loggedInUser.getId())
                    .approvedByUserName(loggedInUser.getName())
                    .selfAssigned(saved.getUser().getId().equals(saved.getAssignedBy().getId()))
                    .build());
            taskRepository.delete(saved); // remove from active tasks
        }

        return toResponse(saved);
    }

    // only the assigning manager (assignedBy) can delete
    public void deleteTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
        User loggedInUser = getLoggedInUser();

        if (!task.getAssignedBy().getId().equals(loggedInUser.getId()))
            throw new RuntimeException("Access denied: only the manager who assigned this task can delete it");

        taskRepository.delete(task);
    }

    // get task history
    public List<TaskHistory> getTaskHistory(Long taskId) {
        return taskHistoryRepository.findByTaskId(taskId);
    }

    // get completed tasks
    public List<CompletedTask> getCompletedTasks() {
        User loggedInUser = getLoggedInUser();
        boolean isAdmin = loggedInUser.getRole() == User.Role.ROLE_ADMIN;

        return isAdmin
                ? completedTaskRepository.findAll()
                : completedTaskRepository.findByAssignedToUserId(loggedInUser.getId());
    }

    // dashboard stats
    public DashboardResponse getDashboard() {
        User loggedInUser = getLoggedInUser();
        boolean isAdmin = loggedInUser.getRole() == User.Role.ROLE_ADMIN;

        List<Task> tasks = isAdmin
                ? taskRepository.findAll()
                : taskRepository.findByUserId(loggedInUser.getId());

        LocalDateTime now = LocalDateTime.now();

        long todo = tasks.stream().filter(t -> t.getTaskStatus() == Task.TaskStatus.TODO && (t.getDueDate() == null || t.getDueDate().isAfter(now))).count();
        long inProgress = tasks.stream().filter(t -> t.getTaskStatus() == Task.TaskStatus.IN_PROGRESS && (t.getDueDate() == null || t.getDueDate().isAfter(now))).count();
        long overdue = tasks.stream().filter(t -> t.getDueDate() != null && t.getDueDate().isBefore(now) && t.getTaskStatus() != Task.TaskStatus.DONE).count();
        long completed = isAdmin
                ? completedTaskRepository.count()
                : completedTaskRepository.findByAssignedToUserId(loggedInUser.getId()).size();

        return DashboardResponse.builder()
                .totalTasks(tasks.size() + completed)
                .todo(todo)
                .inProgress(inProgress)
                .overdue(overdue)
                .completed(completed)
                .build();
    }
}
