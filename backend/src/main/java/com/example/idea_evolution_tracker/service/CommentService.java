package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.dto.CommentDTO;
import com.example.idea_evolution_tracker.dto.CommentRequest;
import com.example.idea_evolution_tracker.exception.ResourceNotFoundException;
import com.example.idea_evolution_tracker.model.Comment;
import com.example.idea_evolution_tracker.model.Idea;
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

    @Transactional
    public CommentDTO addComment(Long ideaId, CommentRequest request) {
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

        return CommentDTO.builder()
                .id(savedComment.getId())
                .content(savedComment.getContent())
                .createdAt(savedComment.getCreatedAt())
                .authorName(savedComment.getAuthorName())
                .build();
    }
}
