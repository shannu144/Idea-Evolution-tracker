package com.example.idea_evolution_tracker.dto;

import lombok.*;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDTO {
    private long totalIdeas;
    private double averageConfidence;
    private long activeIdeas;
    private long draftIdeas;
    private long completedIdeas;
    private long archivedIdeas;
    
    // Experiment stats
    private long totalExperiments;
    private long successExperiments;
    private long failureExperiments;
    private long progressExperiments;
    private double experimentSuccessRate;

    // Monthly or status aggregations
    private Map<String, Long> statusDistribution;
    private Map<String, Long> tagDistribution;
}
