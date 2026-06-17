package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.dto.CommentDTO;
import com.example.idea_evolution_tracker.dto.CommentRequest;
import com.example.idea_evolution_tracker.exception.ResourceNotFoundException;
import com.example.idea_evolution_tracker.model.Comment;
import com.example.idea_evolution_tracker.model.Idea;
import com.example.idea_evolution_tracker.model.User;
import com.example.idea_evolution_tracker.repository.CommentRepository;
import com.example.idea_evolution_tracker.repository.IdeaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final IdeaRepository ideaRepository;
    private final RewardService rewardService;

    @Transactional
    public CommentDTO addComment(Long ideaId, CommentRequest request, User authUser) {
        Idea idea = ideaRepository.findById(ideaId)
                .orElseThrow(() -> new ResourceNotFoundException("Idea not found with id " + ideaId));

        Comment comment = Comment.builder()
                .content(request.getContent())
                .authorName(request.getAuthorName())
                .idea(idea)
                .build();

        Comment savedComment = commentRepository.save(comment);
        idea.getComments().add(savedComment);
        ideaRepository.save(idea);

        // Award points & log activity
        User activeUser = authUser != null ? authUser : idea.getUser();
        rewardService.rewardUserAction(activeUser, 5, "Left comment on: " + idea.getTitle(), idea);

        // Notify idea owner if comment is made by someone else
        if (idea.getUser() != null && !idea.getUser().getId().equals(activeUser.getId())) {
            rewardService.notifyUser(idea.getUser(), "@" + activeUser.getUsername() + " commented on your idea: " + idea.getTitle());
        }

        return CommentDTO.builder()
                .id(savedComment.getId())
                .content(savedComment.getContent())
                .createdAt(savedComment.getCreatedAt())
                .authorName(savedComment.getAuthorName())
                .build();
    }
}
