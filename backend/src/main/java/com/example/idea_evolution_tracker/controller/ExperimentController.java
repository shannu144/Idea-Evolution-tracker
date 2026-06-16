package com.example.idea_evolution_tracker.controller;

import com.example.idea_evolution_tracker.dto.ExperimentDTO;
import com.example.idea_evolution_tracker.dto.ExperimentRequest;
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
            @Valid @RequestBody ExperimentRequest request) {
        ExperimentDTO created = experimentService.addExperiment(versionId, request);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/experiments/{id}")
    public ResponseEntity<ExperimentDTO> updateExperiment(
            @PathVariable Long id,
            @Valid @RequestBody ExperimentRequest request) {
        ExperimentDTO updated = experimentService.updateExperiment(id, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/experiments/{id}")
    public ResponseEntity<Void> deleteExperiment(@PathVariable Long id) {
        experimentService.deleteExperiment(id);
        return ResponseEntity.noContent().build();
    }
}
