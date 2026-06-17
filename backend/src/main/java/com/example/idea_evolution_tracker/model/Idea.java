package com.example.idea_evolution_tracker.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "ideas")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = {"user", "versions", "comments"})
public class Idea {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Title is required")
    @Column(nullable = false)
    private String title;

    @NotBlank(message = "Summary is required")
    @Column(length = 1000)
    private String summary;

    @NotNull
    @Enumerated(EnumType.STRING)
    private IdeaStatus status;

    private String tags; // Comma-separated tags, e.g. "Tech,AI,OpenSource"

    @Builder.Default
    private boolean isBookmarked = false;

    @Builder.Default
    private boolean isPublic = true;

    @Builder.Default
    private boolean isPinned = false;

    @Builder.Default
    private boolean isDeleted = false;

    private String category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private IdeaPriority priority = IdeaPriority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private MaturityStage maturityStage = MaturityStage.CONCEPT;

    @Builder.Default
    private int progressPercentage = 0;

    @Column(columnDefinition = "TEXT")
    private String swotStrengths;

    @Column(columnDefinition = "TEXT")
    private String swotWeaknesses;

    @Column(columnDefinition = "TEXT")
    private String swotOpportunities;

    @Column(columnDefinition = "TEXT")
    private String swotThreats;

    @Column(columnDefinition = "TEXT")
    private String riskAssessment;

    private String estimatedEffort;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"ideas", "hibernateLazyInitializer", "handler"})
    private User user;

    @OneToMany(mappedBy = "idea", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    @OrderBy("versionNumber ASC")
    @JsonIgnoreProperties({"idea"})
    private List<IdeaVersion> versions = new ArrayList<>();

    @OneToMany(mappedBy = "idea", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    @OrderBy("createdAt DESC")
    @JsonIgnoreProperties({"idea"})
    private List<Comment> comments = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
