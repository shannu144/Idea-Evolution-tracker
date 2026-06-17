package com.example.idea_evolution_tracker.repository;

import com.example.idea_evolution_tracker.model.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findTop20ByOrderByTimestampDesc();
    List<ActivityLog> findByIdeaIdOrderByTimestampDesc(Long ideaId);
}
