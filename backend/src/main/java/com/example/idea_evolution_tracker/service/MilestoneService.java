package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.dto.MilestoneDTO;
import com.example.idea_evolution_tracker.dto.MilestoneRequest;
import com.example.idea_evolution_tracker.exception.ResourceNotFoundException;
import com.example.idea_evolution_tracker.model.Idea;
import com.example.idea_evolution_tracker.model.Milestone;
import com.example.idea_evolution_tracker.model.User;
import com.example.idea_evolution_tracker.repository.IdeaRepository;
import com.example.idea_evolution_tracker.repository.MilestoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MilestoneService {

    private final MilestoneRepository milestoneRepository;
    private final IdeaRepository ideaRepository;
    private final RewardService rewardService;

    @Transactional(readOnly = true)
    public List<MilestoneDTO> getMilestonesByIdeaId(Long ideaId) {
        return milestoneRepository.findByIdeaIdOrderByTargetDateAsc(ideaId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public MilestoneDTO createMilestone(Long ideaId, MilestoneRequest request, User authUser) {
        Idea idea = ideaRepository.findById(ideaId)
                .orElseThrow(() -> new ResourceNotFoundException("Idea not found with id " + ideaId));

        Milestone milestone = Milestone.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .targetDate(request.getTargetDate())
                .completed(request.isCompleted())
                .idea(idea)
                .build();

        Milestone saved = milestoneRepository.save(milestone);

        // Award points & log activity
        User activeUser = authUser != null ? authUser : idea.getUser();
        rewardService.rewardUserAction(activeUser, 10, "Added milestone: " + saved.getTitle(), idea);

        return convertToDTO(saved);
    }

    @Transactional
    public MilestoneDTO updateMilestone(Long milestoneId, MilestoneRequest request, User authUser) {
        Milestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found with id " + milestoneId));

        boolean wasCompleted = milestone.isCompleted();
        milestone.setTitle(request.getTitle());
        milestone.setDescription(request.getDescription());
        milestone.setTargetDate(request.getTargetDate());
        milestone.setCompleted(request.isCompleted());

        Milestone saved = milestoneRepository.save(milestone);

        User activeUser = authUser != null ? authUser : milestone.getIdea().getUser();
        if (!wasCompleted && saved.isCompleted()) {
            rewardService.rewardUserAction(activeUser, 10, "Reached milestone: " + saved.getTitle(), milestone.getIdea());
        } else {
            rewardService.logActionWithoutPoints(activeUser, "Updated milestone: " + saved.getTitle(), milestone.getIdea());
        }

        return convertToDTO(saved);
    }

    @Transactional
    public void deleteMilestone(Long milestoneId, User authUser) {
        Milestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found with id " + milestoneId));
        milestoneRepository.delete(milestone);

        User activeUser = authUser != null ? authUser : milestone.getIdea().getUser();
        rewardService.logActionWithoutPoints(activeUser, "Deleted milestone: " + milestone.getTitle(), milestone.getIdea());
    }

    private MilestoneDTO convertToDTO(Milestone milestone) {
        return MilestoneDTO.builder()
                .id(milestone.getId())
                .title(milestone.getTitle())
                .description(milestone.getDescription())
                .targetDate(milestone.getTargetDate())
                .completed(milestone.isCompleted())
                .ideaId(milestone.getIdea().getId())
                .build();
    }
}
