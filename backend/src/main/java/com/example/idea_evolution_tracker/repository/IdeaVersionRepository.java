package com.example.idea_evolution_tracker.repository;

import com.example.idea_evolution_tracker.model.IdeaVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IdeaVersionRepository extends JpaRepository<IdeaVersion, Long> {
    List<IdeaVersion> findByIdeaIdOrderByVersionNumberAsc(Long ideaId);
}
