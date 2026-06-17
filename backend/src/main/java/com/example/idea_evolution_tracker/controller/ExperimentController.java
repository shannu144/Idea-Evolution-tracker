package com.example.idea_evolution_tracker.controller;

import com.example.idea_evolution_tracker.dto.ExperimentDTO;
import com.example.idea_evolution_tracker.dto.ExperimentRequest;
import com.example.idea_evolution_tracker.model.User;
import com.example.idea_evolution_tracker.service.ExperimentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ExperimentController {

    private final ExperimentService experimentService;

    @PostMapping("/versions/{versionId}/experiments")
    public ResponseEntity<ExperimentDTO> addExperiment(
            @PathVariable Long versionId,
            @Valid @RequestBody ExperimentRequest request,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        ExperimentDTO created = experimentService.addExperiment(versionId, request, currentUser);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/experiments/{id}")
    public ResponseEntity<ExperimentDTO> updateExperiment(
            @PathVariable Long id,
            @Valid @RequestBody ExperimentRequest request,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        ExperimentDTO updated = experimentService.updateExperiment(id, request, currentUser);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/experiments/{id}")
    public ResponseEntity<Void> deleteExperiment(
            @PathVariable Long id,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        experimentService.deleteExperiment(id, currentUser);
        return ResponseEntity.noContent().build();
    }
}
