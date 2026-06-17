package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.dto.ExperimentDTO;
import com.example.idea_evolution_tracker.dto.ExperimentRequest;
import com.example.idea_evolution_tracker.exception.ResourceNotFoundException;
import com.example.idea_evolution_tracker.model.Experiment;
import com.example.idea_evolution_tracker.model.IdeaVersion;
import com.example.idea_evolution_tracker.model.User;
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
    private final RewardService rewardService;

    @Transactional
    public ExperimentDTO addExperiment(Long versionId, ExperimentRequest request, User authUser) {
        IdeaVersion version = versionRepository.findById(versionId)
                .orElseThrow(() -> new ResourceNotFoundException("Idea version not found with id " + versionId));

        Experiment experiment = Experiment.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .outcome(request.getOutcome())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .lessonsLearned(request.getLessonsLearned())
                .version(version)
                .build();

        Experiment savedExperiment = experimentRepository.save(experiment);
        version.getExperiments().add(savedExperiment);
        versionRepository.save(version);

        // Award points & log activity
        User activeUser = authUser != null ? authUser : version.getIdea().getUser();
        rewardService.rewardUserAction(activeUser, 10, "Launched experiment: " + savedExperiment.getTitle() + " on v" + version.getVersionNumber(), version.getIdea());

        return convertToDTO(savedExperiment);
    }

    @Transactional
    public ExperimentDTO updateExperiment(Long experimentId, ExperimentRequest request, User authUser) {
        Experiment experiment = experimentRepository.findById(experimentId)
                .orElseThrow(() -> new ResourceNotFoundException("Experiment not found with id " + experimentId));

        experiment.setTitle(request.getTitle());
        experiment.setDescription(request.getDescription());
        experiment.setOutcome(request.getOutcome());
        experiment.setStartDate(request.getStartDate());
        experiment.setEndDate(request.getEndDate());
        experiment.setLessonsLearned(request.getLessonsLearned());

        Experiment savedExperiment = experimentRepository.save(experiment);

        // Log audit
        User activeUser = authUser != null ? authUser : experiment.getVersion().getIdea().getUser();
        rewardService.logActionWithoutPoints(activeUser, "Updated experiment " + savedExperiment.getTitle() + " to: " + savedExperiment.getOutcome(), experiment.getVersion().getIdea());

        return convertToDTO(savedExperiment);
    }

    @Transactional
    public void deleteExperiment(Long experimentId, User authUser) {
        Experiment experiment = experimentRepository.findById(experimentId)
                .orElseThrow(() -> new ResourceNotFoundException("Experiment not found with id " + experimentId));
        
        IdeaVersion version = experiment.getVersion();
        version.getExperiments().remove(experiment);
        versionRepository.save(version);
        experimentRepository.delete(experiment);

        // Log audit
        User activeUser = authUser != null ? authUser : version.getIdea().getUser();
        rewardService.logActionWithoutPoints(activeUser, "Deleted experiment: " + experiment.getTitle() + " from v" + version.getVersionNumber(), version.getIdea());
    }

    private ExperimentDTO convertToDTO(Experiment e) {
        return ExperimentDTO.builder()
                .id(e.getId())
                .title(e.getTitle())
                .description(e.getDescription())
                .outcome(e.getOutcome())
                .startDate(e.getStartDate())
                .endDate(e.getEndDate())
                .lessonsLearned(e.getLessonsLearned())
                .versionId(e.getVersion().getId())
                .versionNumber(e.getVersion().getVersionNumber())
                .build();
    }
}
