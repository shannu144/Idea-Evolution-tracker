package com.example.idea_evolution_tracker.controller;

import com.example.idea_evolution_tracker.dto.MilestoneDTO;
import com.example.idea_evolution_tracker.dto.MilestoneRequest;
import com.example.idea_evolution_tracker.model.User;
import com.example.idea_evolution_tracker.service.MilestoneService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MilestoneController {

    private final MilestoneService milestoneService;

    @GetMapping("/ideas/{ideaId}/milestones")
    public ResponseEntity<List<MilestoneDTO>> getMilestonesByIdeaId(@PathVariable Long ideaId) {
        return ResponseEntity.ok(milestoneService.getMilestonesByIdeaId(ideaId));
    }

    @PostMapping("/ideas/{ideaId}/milestones")
    public ResponseEntity<MilestoneDTO> createMilestone(
            @PathVariable Long ideaId,
            @Valid @RequestBody MilestoneRequest request,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        MilestoneDTO created = milestoneService.createMilestone(ideaId, request, currentUser);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/milestones/{milestoneId}")
    public ResponseEntity<MilestoneDTO> updateMilestone(
            @PathVariable Long milestoneId,
            @Valid @RequestBody MilestoneRequest request,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        MilestoneDTO updated = milestoneService.updateMilestone(milestoneId, request, currentUser);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/milestones/{milestoneId}")
    public ResponseEntity<Void> deleteMilestone(
            @PathVariable Long milestoneId,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        milestoneService.deleteMilestone(milestoneId, currentUser);
        return ResponseEntity.noContent().build();
    }
}
