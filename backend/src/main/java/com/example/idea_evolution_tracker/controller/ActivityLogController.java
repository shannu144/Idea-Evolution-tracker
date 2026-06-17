package com.example.idea_evolution_tracker.controller;

import com.example.idea_evolution_tracker.dto.ActivityLogDTO;
import com.example.idea_evolution_tracker.service.ActivityLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/activities")
@RequiredArgsConstructor
public class ActivityLogController {

    private final ActivityLogService activityLogService;

    @GetMapping
    public ResponseEntity<List<ActivityLogDTO>> getGlobalFeed() {
        return ResponseEntity.ok(activityLogService.getGlobalFeed());
    }

    @GetMapping("/idea/{ideaId}")
    public ResponseEntity<List<ActivityLogDTO>> getIdeaFeed(@PathVariable Long ideaId) {
        return ResponseEntity.ok(activityLogService.getIdeaFeed(ideaId));
    }
}
