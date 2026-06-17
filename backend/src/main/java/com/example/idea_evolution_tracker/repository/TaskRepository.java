package com.example.idea_evolution_tracker.repository;

import com.example.idea_evolution_tracker.model.Task;
import com.example.idea_evolution_tracker.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByIdeaId(Long ideaId);
    List<Task> findByIdeaIdAndStatus(Long ideaId, TaskStatus status);
}
