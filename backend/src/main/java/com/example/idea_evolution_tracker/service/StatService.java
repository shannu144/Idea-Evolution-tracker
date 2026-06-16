package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.model.EndpointStat;
import com.example.idea_evolution_tracker.repository.EndpointStatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StatService {

    private final EndpointStatRepository statRepository;

    @Transactional(readOnly = true)
    public List<EndpointStat> getAllStats() {
        return statRepository.findAll();
    }
}
