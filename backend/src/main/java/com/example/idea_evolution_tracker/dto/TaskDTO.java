package com.example.idea_evolution_tracker.dto;

import com.example.idea_evolution_tracker.model.IdeaPriority;
import com.example.idea_evolution_tracker.model.TaskStatus;
import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskDTO {
    private Long id;
    private String title;
    private String description;
    private TaskStatus status;
    private IdeaPriority priority;
    private LocalDate dueDate;
    private Long ideaId;
    private Long versionId;
    private Integer versionNumber;
}
