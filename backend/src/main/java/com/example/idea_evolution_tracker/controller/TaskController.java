package com.example.idea_evolution_tracker.controller;

import com.example.idea_evolution_tracker.dto.TaskDTO;
import com.example.idea_evolution_tracker.dto.TaskRequest;
import com.example.idea_evolution_tracker.model.TaskStatus;
import com.example.idea_evolution_tracker.model.User;
import com.example.idea_evolution_tracker.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @GetMapping("/ideas/{ideaId}/tasks")
    public ResponseEntity<List<TaskDTO>> getTasksByIdeaId(@PathVariable Long ideaId) {
        return ResponseEntity.ok(taskService.getTasksByIdeaId(ideaId));
    }

    @PostMapping("/ideas/{ideaId}/tasks")
    public ResponseEntity<TaskDTO> createTask(
            @PathVariable Long ideaId,
            @Valid @RequestBody TaskRequest request,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        TaskDTO created = taskService.createTask(ideaId, request, currentUser);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/tasks/{taskId}")
    public ResponseEntity<TaskDTO> updateTask(
            @PathVariable Long taskId,
            @Valid @RequestBody TaskRequest request,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        TaskDTO updated = taskService.updateTask(taskId, request, currentUser);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/tasks/{taskId}/status")
    public ResponseEntity<TaskDTO> updateTaskStatus(
            @PathVariable Long taskId,
            @RequestParam TaskStatus status,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        TaskDTO updated = taskService.updateTaskStatus(taskId, status, currentUser);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/tasks/{taskId}")
    public ResponseEntity<Void> deleteTask(
            @PathVariable Long taskId,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        taskService.deleteTask(taskId, currentUser);
        return ResponseEntity.noContent().build();
    }
}
