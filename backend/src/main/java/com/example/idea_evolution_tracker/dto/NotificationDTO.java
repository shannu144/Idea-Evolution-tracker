package com.example.idea_evolution_tracker.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationDTO {
    private Long id;
    private String message;
    private boolean isRead;
    private LocalDateTime timestamp;
    private Long userId;
}
