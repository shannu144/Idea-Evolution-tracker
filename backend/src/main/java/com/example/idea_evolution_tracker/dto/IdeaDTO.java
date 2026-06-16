package com.example.idea_evolution_tracker.dto;

import com.example.idea_evolution_tracker.model.IdeaStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IdeaDTO {
    private Long id;
    private String title;
    private String summary;
    private IdeaStatus status;
    private String tags;
    private boolean isBookmarked;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // User info
    private Long userId;
    private String username;

    // Computed / current state fields
    private int currentVersionNumber;
    private int currentConfidenceScore;
    private String currentDescription;
    
    // Growth metrics (first confidence to current confidence)
    private int confidenceGrowth;

    // Counts
    private int versionsCount;
    private int commentsCount;

    // Detailed lists (populated for detail endpoints)
    private List<IdeaVersionDTO> versions;
    private List<CommentDTO> comments;
}
