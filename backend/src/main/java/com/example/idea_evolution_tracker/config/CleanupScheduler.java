package com.example.idea_evolution_tracker.config;

import com.example.idea_evolution_tracker.model.Idea;
import com.example.idea_evolution_tracker.repository.IdeaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class CleanupScheduler {

    private final IdeaRepository ideaRepository;

    // Run every day at midnight to purge old soft-deleted ideas
    @Scheduled(cron = "0 0 0 * * ?")
    @Transactional
    public void purgeExpiredRecycleBinIdeas() {
        System.out.println("[Scheduler] Starting Recycle Bin cleanup job...");
        LocalDateTime cutoff = LocalDateTime.now().minusDays(30);
        List<Idea> expired = ideaRepository.findByIsDeletedTrueAndUpdatedAtBefore(cutoff);
        
        if (!expired.isEmpty()) {
            ideaRepository.deleteAll(expired);
            System.out.println("[Scheduler] Successfully purged " + expired.size() + " expired ideas.");
        } else {
            System.out.println("[Scheduler] No expired recycle bin ideas found.");
        }
    }
}
