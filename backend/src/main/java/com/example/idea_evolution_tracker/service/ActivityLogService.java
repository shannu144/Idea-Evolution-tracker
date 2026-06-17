package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.dto.ActivityLogDTO;
import com.example.idea_evolution_tracker.model.ActivityLog;
import com.example.idea_evolution_tracker.repository.ActivityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityRepository;

    @Transactional(readOnly = true)
    public List<ActivityLogDTO> getGlobalFeed() {
        return activityRepository.findTop20ByOrderByTimestampDesc().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ActivityLogDTO> getIdeaFeed(Long ideaId) {
        return activityRepository.findByIdeaIdOrderByTimestampDesc(ideaId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private ActivityLogDTO convertToDTO(ActivityLog log) {
        return ActivityLogDTO.builder()
                .id(log.getId())
                .action(log.getAction())
                .timestamp(log.getTimestamp())
                .username(log.getUser() != null ? log.getUser().getUsername() : "System")
                .ideaId(log.getIdea() != null ? log.getIdea().getId() : null)
                .ideaTitle(log.getIdea() != null ? log.getIdea().getTitle() : null)
                .build();
    }
}
