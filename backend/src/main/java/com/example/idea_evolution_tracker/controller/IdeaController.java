package com.example.idea_evolution_tracker.controller;

import com.example.idea_evolution_tracker.dto.*;
import com.example.idea_evolution_tracker.model.IdeaStatus;
import com.example.idea_evolution_tracker.model.User;
import com.example.idea_evolution_tracker.service.IdeaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ideas")
@RequiredArgsConstructor
public class IdeaController {

    private final IdeaService ideaService;

    @GetMapping
    public ResponseEntity<Page<IdeaDTO>> getIdeas(
            @RequestParam(required = false) IdeaStatus status,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) Boolean bookmarked,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<IdeaDTO> ideas = ideaService.getIdeas(status, tag, bookmarked, search, pageable);
        return ResponseEntity.ok(ideas);
    }

    @GetMapping("/{id}")
    public ResponseEntity<IdeaDTO> getIdeaById(@PathVariable Long id) {
        return ResponseEntity.ok(ideaService.getIdeaById(id));
    }

    @PostMapping
    public ResponseEntity<IdeaDTO> createIdea(
            @Valid @RequestBody IdeaCreateRequest request,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        IdeaDTO created = ideaService.createIdea(request, currentUser);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<IdeaDTO> updateIdea(
            @PathVariable Long id,
            @Valid @RequestBody IdeaDTO dto,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        IdeaDTO updated = ideaService.updateIdea(id, dto, currentUser);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIdea(
            @PathVariable Long id,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        ideaService.deleteIdea(id, currentUser);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/versions")
    public ResponseEntity<IdeaDTO> evolveIdea(
            @PathVariable Long id,
            @Valid @RequestBody IdeaVersionRequest request,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        IdeaDTO updated = ideaService.evolveIdea(id, request, currentUser);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}/versions/latest")
    public ResponseEntity<IdeaDTO> undoLatestVersion(@PathVariable Long id) {
        IdeaDTO updated = ideaService.undoLatestVersion(id);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/{id}/versions/{versionNumber}/restore")
    public ResponseEntity<IdeaDTO> restoreVersion(
            @PathVariable Long id,
            @PathVariable int versionNumber,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        IdeaDTO updated = ideaService.restoreVersion(id, versionNumber, currentUser);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/{id}/bookmark")
    public ResponseEntity<IdeaDTO> toggleBookmark(@PathVariable Long id) {
        IdeaDTO updated = ideaService.toggleBookmark(id);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/improved")
    public ResponseEntity<List<IdeaDTO>> getMostImprovedIdeas() {
        return ResponseEntity.ok(ideaService.getMostImprovedIdeas());
    }

    @GetMapping("/recycle-bin")
    public ResponseEntity<Page<IdeaDTO>> getRecycleBin(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("updatedAt").descending());
        return ResponseEntity.ok(ideaService.getRecycleBin(pageable));
    }

    @PostMapping("/{id}/recycle-bin/restore")
    public ResponseEntity<IdeaDTO> restoreFromRecycleBin(
            @PathVariable Long id,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        IdeaDTO restored = ideaService.restoreFromRecycleBin(id, currentUser);
        return ResponseEntity.ok(restored);
    }

    @DeleteMapping("/{id}/recycle-bin/purge")
    public ResponseEntity<Void> purgeIdea(
            @PathVariable Long id,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        ideaService.purgeIdea(id, currentUser);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDTO> getDashboardStats() {
        return ResponseEntity.ok(ideaService.getDashboardStats());
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportToCSV() {
        String csvData = ideaService.exportIdeasToCSV();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"ideas_evolution.csv\"")
                .header(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8")
                .body(csvData);
    }
}
