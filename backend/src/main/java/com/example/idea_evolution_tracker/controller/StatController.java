package com.example.idea_evolution_tracker.controller;

import com.example.idea_evolution_tracker.model.EndpointStat;
import com.example.idea_evolution_tracker.service.StatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class StatController {

    private final StatService statService;

    @GetMapping
    public ResponseEntity<List<EndpointStat>> getStats() {
        return ResponseEntity.ok(statService.getAllStats());
    }
}
