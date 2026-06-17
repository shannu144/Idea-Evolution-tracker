package com.example.idea_evolution_tracker.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActivityLogDTO {
    private Long id;
    private String action;
    private LocalDateTime timestamp;
    private String username;
    private Long ideaId;
    private String ideaTitle;
}
