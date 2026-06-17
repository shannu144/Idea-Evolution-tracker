package com.example.idea_evolution_tracker.dto;

import com.example.idea_evolution_tracker.model.UserRole;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserAuthResponse {
    private String token;
    private Long userId;
    private String username;
    private String email;
    private UserRole role;
    private int points;
    private int streakCount;
    private String badges;
}
