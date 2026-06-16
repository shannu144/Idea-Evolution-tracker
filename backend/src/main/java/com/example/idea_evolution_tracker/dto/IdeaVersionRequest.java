package com.example.idea_evolution_tracker.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IdeaVersionRequest {

    @NotBlank(message = "Version description is required")
    private String description;

    @Min(value = 0, message = "Confidence score must be at least 0")
    @Max(value = 100, message = "Confidence score cannot exceed 100")
    private int confidenceScore;

    @NotBlank(message = "Change log is required")
    private String changeLog;
}
