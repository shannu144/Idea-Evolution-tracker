package com.example.idea_evolution_tracker.repository;

import com.example.idea_evolution_tracker.model.Idea;
import com.example.idea_evolution_tracker.model.IdeaStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface IdeaRepository extends JpaRepository<Idea, Long> {

    @Query("SELECT DISTINCT i FROM Idea i LEFT JOIN i.versions v WHERE " +
           "i.isDeleted = false AND " +
           "(:status IS NULL OR i.status = :status) AND " +
           "(:tag IS NULL OR i.tags LIKE %:tag%) AND " +
           "(:bookmarked IS NULL OR i.isBookmarked = :bookmarked) AND " +
           "(:search IS NULL OR :search = '' OR " +
           "LOWER(i.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(i.summary) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(v.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Idea> findWithFilters(@Param("status") IdeaStatus status,
                               @Param("tag") String tag,
                               @Param("bookmarked") Boolean bookmarked,
                               @Param("search") String search,
                               Pageable pageable);

    @Query("SELECT i FROM Idea i WHERE i.isDeleted = true")
    Page<Idea> findRecycleBin(Pageable pageable);

    java.util.List<Idea> findByIsDeletedTrueAndUpdatedAtBefore(java.time.LocalDateTime cutoff);
}
