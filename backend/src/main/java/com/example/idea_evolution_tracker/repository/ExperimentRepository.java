package com.example.idea_evolution_tracker.repository;

import com.example.idea_evolution_tracker.model.Experiment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExperimentRepository extends JpaRepository<Experiment, Long> {
}
