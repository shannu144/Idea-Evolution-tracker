package com.example.idea_evolution_tracker.dto;

import com.example.idea_evolution_tracker.model.ExperimentOutcome;
import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExperimentDTO {
    private Long id;
    private String title;
    private String description;
    private ExperimentOutcome outcome;
    private LocalDate startDate;
    private LocalDate endDate;
    private String lessonsLearned;
    private Long versionId;
    private int versionNumber;
}
