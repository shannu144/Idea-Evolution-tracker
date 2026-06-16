package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.dto.ExperimentDTO;
import com.example.idea_evolution_tracker.dto.ExperimentRequest;
import com.example.idea_evolution_tracker.exception.ResourceNotFoundException;
import com.example.idea_evolution_tracker.model.Experiment;
import com.example.idea_evolution_tracker.model.IdeaVersion;
import com.example.idea_evolution_tracker.repository.ExperimentRepository;
import com.example.idea_evolution_tracker.repository.IdeaVersionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ExperimentService {

    private final ExperimentRepository experimentRepository;
    private final IdeaVersionRepository versionRepository;

    @Transactional
    public ExperimentDTO addExperiment(Long versionId, ExperimentRequest request) {
        IdeaVersion version = versionRepository.findById(versionId)
                .orElseThrow(() -> new ResourceNotFoundException("Idea version not found with id " + versionId));

        Experiment experiment = Experiment.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .outcome(request.getOutcome())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .version(version)
                .build();

        Experiment savedExperiment = experimentRepository.save(experiment);
        version.getExperiments().add(savedExperiment);
        versionRepository.save(version);

        return convertToDTO(savedExperiment);
    }

    @Transactional
    public ExperimentDTO updateExperiment(Long experimentId, ExperimentRequest request) {
        Experiment experiment = experimentRepository.findById(experimentId)
                .orElseThrow(() -> new ResourceNotFoundException("Experiment not found with id " + experimentId));

        experiment.setTitle(request.getTitle());
        experiment.setDescription(request.getDescription());
        experiment.setOutcome(request.getOutcome());
        experiment.setStartDate(request.getStartDate());
        experiment.setEndDate(request.getEndDate());

        Experiment savedExperiment = experimentRepository.save(experiment);
        return convertToDTO(savedExperiment);
    }

    @Transactional
    public void deleteExperiment(Long experimentId) {
        Experiment experiment = experimentRepository.findById(experimentId)
                .orElseThrow(() -> new ResourceNotFoundException("Experiment not found with id " + experimentId));
        
        IdeaVersion version = experiment.getVersion();
        version.getExperiments().remove(experiment);
        versionRepository.save(version);
        experimentRepository.delete(experiment);
    }

    private ExperimentDTO convertToDTO(Experiment e) {
        return ExperimentDTO.builder()
                .id(e.getId())
                .title(e.getTitle())
                .description(e.getDescription())
                .outcome(e.getOutcome())
                .startDate(e.getStartDate())
                .endDate(e.getEndDate())
                .versionId(e.getVersion().getId())
                .versionNumber(e.getVersion().getVersionNumber())
                .build();
    }
}
