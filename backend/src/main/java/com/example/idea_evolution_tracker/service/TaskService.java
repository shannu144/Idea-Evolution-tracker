package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.dto.TaskDTO;
import com.example.idea_evolution_tracker.dto.TaskRequest;
import com.example.idea_evolution_tracker.exception.ResourceNotFoundException;
import com.example.idea_evolution_tracker.model.*;
import com.example.idea_evolution_tracker.repository.IdeaRepository;
import com.example.idea_evolution_tracker.repository.IdeaVersionRepository;
import com.example.idea_evolution_tracker.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final IdeaRepository ideaRepository;
    private final IdeaVersionRepository versionRepository;
    private final RewardService rewardService;

    @Transactional(readOnly = true)
    public List<TaskDTO> getTasksByIdeaId(Long ideaId) {
        return taskRepository.findByIdeaId(ideaId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public TaskDTO createTask(Long ideaId, TaskRequest request, User authUser) {
        Idea idea = ideaRepository.findById(ideaId)
                .orElseThrow(() -> new ResourceNotFoundException("Idea not found with id " + ideaId));

        IdeaVersion version = null;
        if (request.getVersionId() != null) {
            version = versionRepository.findById(request.getVersionId()).orElse(null);
        }

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(request.getStatus())
                .priority(request.getPriority())
                .dueDate(request.getDueDate())
                .idea(idea)
                .version(version)
                .build();

        Task saved = taskRepository.save(task);

        // Award points & log activity
        User activeUser = authUser != null ? authUser : idea.getUser();
        rewardService.rewardUserAction(activeUser, 5, "Added task: " + saved.getTitle(), idea);

        return convertToDTO(saved);
    }

    @Transactional
    public TaskDTO updateTask(Long taskId, TaskRequest request, User authUser) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id " + taskId));

        TaskStatus oldStatus = task.getStatus();

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus());
        task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());

        if (request.getVersionId() != null) {
            IdeaVersion version = versionRepository.findById(request.getVersionId()).orElse(null);
            task.setVersion(version);
        } else {
            task.setVersion(null);
        }

        Task saved = taskRepository.save(task);

        // If status changed to DONE, award completion points
        User activeUser = authUser != null ? authUser : task.getIdea().getUser();
        if (oldStatus != TaskStatus.DONE && saved.getStatus() == TaskStatus.DONE) {
            rewardService.rewardUserAction(activeUser, 5, "Completed task: " + saved.getTitle(), task.getIdea());
        } else {
            rewardService.logActionWithoutPoints(activeUser, "Updated task: " + saved.getTitle(), task.getIdea());
        }

        return convertToDTO(saved);
    }

    @Transactional
    public TaskDTO updateTaskStatus(Long taskId, TaskStatus status, User authUser) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id " + taskId));

        TaskStatus oldStatus = task.getStatus();
        task.setStatus(status);
        Task saved = taskRepository.save(task);

        User activeUser = authUser != null ? authUser : task.getIdea().getUser();
        if (oldStatus != TaskStatus.DONE && status == TaskStatus.DONE) {
            rewardService.rewardUserAction(activeUser, 5, "Completed task: " + saved.getTitle(), task.getIdea());
        } else {
            rewardService.logActionWithoutPoints(activeUser, "Moved task '" + saved.getTitle() + "' to " + status, task.getIdea());
        }

        return convertToDTO(saved);
    }

    @Transactional
    public void deleteTask(Long taskId, User authUser) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id " + taskId));
        taskRepository.delete(task);

        User activeUser = authUser != null ? authUser : task.getIdea().getUser();
        rewardService.logActionWithoutPoints(activeUser, "Deleted task: " + task.getTitle(), task.getIdea());
    }

    private TaskDTO convertToDTO(Task task) {
        return TaskDTO.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .priority(task.getPriority())
                .dueDate(task.getDueDate())
                .ideaId(task.getIdea().getId())
                .versionId(task.getVersion() != null ? task.getVersion().getId() : null)
                .versionNumber(task.getVersion() != null ? task.getVersion().getVersionNumber() : null)
                .build();
    }
}
