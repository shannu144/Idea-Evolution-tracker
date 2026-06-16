package com.example.idea_evolution_tracker.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IdeaVersionDTO {
    private Long id;
    private int versionNumber;
    private String description;
    private int confidenceScore;
    private String changeLog;
    private LocalDateTime createdAt;
    private List<ExperimentDTO> experiments;
}
