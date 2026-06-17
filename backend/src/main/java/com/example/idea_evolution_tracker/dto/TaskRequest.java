package com.example.idea_evolution_tracker.dto;

import com.example.idea_evolution_tracker.model.IdeaPriority;
import com.example.idea_evolution_tracker.model.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskRequest {

    @NotBlank(message = "Task title is required")
    private String title;

    private String description;

    @NotNull(message = "Task status is required")
    private TaskStatus status;

    @NotNull(message = "Task priority is required")
    private IdeaPriority priority;

    private LocalDate dueDate;

    private Long versionId; // Optional version link
}
