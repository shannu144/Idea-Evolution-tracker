package com.example.idea_evolution_tracker.repository;

import com.example.idea_evolution_tracker.model.Milestone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MilestoneRepository extends JpaRepository<Milestone, Long> {
    List<Milestone> findByIdeaIdOrderByTargetDateAsc(Long ideaId);
}
