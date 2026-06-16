package com.example.idea_evolution_tracker.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "endpoint_stats", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"endpoint", "method"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EndpointStat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String endpoint;

    @Column(nullable = false)
    private String method;

    @Builder.Default
    @Column(nullable = false)
    private Long requestCount = 0L;
}
