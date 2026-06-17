package com.example.idea_evolution_tracker.controller;

import com.example.idea_evolution_tracker.dto.CommentDTO;
import com.example.idea_evolution_tracker.dto.CommentRequest;
import com.example.idea_evolution_tracker.model.User;
import com.example.idea_evolution_tracker.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ideas/{ideaId}/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @PostMapping
    public ResponseEntity<CommentDTO> addComment(
            @PathVariable Long ideaId,
            @Valid @RequestBody CommentRequest request,
            @RequestAttribute(value = "currentUser", required = false) User currentUser) {
        // If logged in, overwrite author name to ensure integrity
        if (currentUser != null) {
            request.setAuthorName(currentUser.getUsername());
        }
        CommentDTO comment = commentService.addComment(ideaId, request, currentUser);
        return new ResponseEntity<>(comment, HttpStatus.CREATED);
    }
}
