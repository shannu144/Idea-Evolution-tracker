package com.example.idea_evolution_tracker.dto;

import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MilestoneDTO {
    private Long id;
    private String title;
    private String description;
    private LocalDate targetDate;
    private boolean completed;
    private Long ideaId;
}
