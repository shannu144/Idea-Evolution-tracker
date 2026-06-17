package com.example.idea_evolution_tracker.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IdeaCreateRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Summary is required")
    private String summary;

    @NotBlank(message = "Initial version description is required")
    private String description;

    @Min(value = 0, message = "Confidence score must be at least 0")
    @Max(value = 100, message = "Confidence score cannot exceed 100")
    private int confidenceScore;

    private String tags;

    @NotNull(message = "User ID is required")
    private Long userId;

    private String category;
    private com.example.idea_evolution_tracker.model.IdeaPriority priority;
    private com.example.idea_evolution_tracker.model.MaturityStage maturityStage;
    private String estimatedEffort;

    private String swotStrengths;
    private String swotWeaknesses;
    private String swotOpportunities;
    private String swotThreats;
    private String riskAssessment;

    @Builder.Default
    private boolean isPublic = true;
    @Builder.Default
    private boolean isPinned = false;
}
