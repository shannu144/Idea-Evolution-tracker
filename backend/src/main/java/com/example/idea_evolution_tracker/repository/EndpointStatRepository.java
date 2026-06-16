package com.example.idea_evolution_tracker.repository;

import com.example.idea_evolution_tracker.model.EndpointStat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EndpointStatRepository extends JpaRepository<EndpointStat, Long> {
    Optional<EndpointStat> findByEndpointAndMethod(String endpoint, String method);
}
