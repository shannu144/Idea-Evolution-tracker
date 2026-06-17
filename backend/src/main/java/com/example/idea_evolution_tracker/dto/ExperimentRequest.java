package com.example.idea_evolution_tracker.dto;

import com.example.idea_evolution_tracker.model.ExperimentOutcome;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExperimentRequest {

    @NotBlank(message = "Experiment title is required")
    private String title;

    private String description;

    @NotNull(message = "Experiment outcome is required")
    private ExperimentOutcome outcome;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    private LocalDate endDate;

    private String lessonsLearned;
}
