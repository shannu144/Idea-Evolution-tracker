package com.example.idea_evolution_tracker.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommentRequest {

    @NotBlank(message = "Comment content cannot be blank")
    private String content;

    @NotBlank(message = "Author name is required")
    private String authorName;
}
