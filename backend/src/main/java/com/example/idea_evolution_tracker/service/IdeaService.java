package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.dto.*;
import com.example.idea_evolution_tracker.exception.ResourceNotFoundException;
import com.example.idea_evolution_tracker.model.*;
import com.example.idea_evolution_tracker.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class IdeaService {

    private final IdeaRepository ideaRepository;
    private final UserRepository userRepository;
    private final IdeaVersionRepository versionRepository;
    private final ExperimentRepository experimentRepository;

    @Transactional(readOnly = true)
    public Page<IdeaDTO> getIdeas(IdeaStatus status, String tag, Boolean bookmarked, String search, Pageable pageable) {
        Page<Idea> ideasPage = ideaRepository.findWithFilters(status, tag, bookmarked, search, pageable);
        return ideasPage.map(idea -> convertToDTO(idea, false));
    }

    @Transactional(readOnly = true)
    public IdeaDTO getIdeaById(Long id) {
        Idea idea = ideaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Idea not found with id " + id));
        return convertToDTO(idea, true);
    }

    @Transactional
    public IdeaDTO createIdea(IdeaCreateRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + request.getUserId()));

        Idea idea = Idea.builder()
                .title(request.getTitle())
                .summary(request.getSummary())
                .status(IdeaStatus.ACTIVE) // Default to ACTIVE status
                .tags(request.getTags())
                .isBookmarked(false)
                .user(user)
                .build();

        Idea savedIdea = ideaRepository.save(idea);

        // Auto-create version 1
        IdeaVersion v1 = IdeaVersion.builder()
                .versionNumber(1)
                .description(request.getDescription())
                .confidenceScore(request.getConfidenceScore())
                .changeLog("Initial Idea Conception")
                .idea(savedIdea)
                .build();

        versionRepository.save(v1);
        savedIdea.getVersions().add(v1);

        return convertToDTO(savedIdea, true);
    }

    @Transactional
    public IdeaDTO evolveIdea(Long id, IdeaVersionRequest request) {
        Idea idea = ideaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Idea not found with id " + id));

        // Get the latest version number
        int latestVersionNum = idea.getVersions().stream()
                .mapToInt(IdeaVersion::getVersionNumber)
                .max()
                .orElse(0);

        IdeaVersion newVersion = IdeaVersion.builder()
                .versionNumber(latestVersionNum + 1)
                .description(request.getDescription())
                .confidenceScore(request.getConfidenceScore())
                .changeLog(request.getChangeLog())
                .idea(idea)
                .build();

        versionRepository.save(newVersion);
        idea.getVersions().add(newVersion);
        ideaRepository.save(idea); // Updates updatedAt via @PreUpdate

        return convertToDTO(idea, true);
    }

    @Transactional
    public IdeaDTO undoLatestVersion(Long id) {
        Idea idea = ideaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Idea not found with id " + id));

        List<IdeaVersion> versions = idea.getVersions();
        if (versions.size() <= 1) {
            throw new IllegalArgumentException("Cannot undo the only version of an idea. Delete the idea instead.");
        }

        // Find the latest version
        IdeaVersion latest = versions.stream()
                .max(Comparator.comparingInt(IdeaVersion::getVersionNumber))
                .orElseThrow(() -> new IllegalStateException("No version found to delete"));

        // Remove from list and delete from database
        versions.remove(latest);
        versionRepository.delete(latest);
        
        Idea savedIdea = ideaRepository.save(idea);
        return convertToDTO(savedIdea, true);
    }

    @Transactional
    public IdeaDTO toggleBookmark(Long id) {
        Idea idea = ideaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Idea not found with id " + id));
        idea.setBookmarked(!idea.isBookmarked());
        Idea savedIdea = ideaRepository.save(idea);
        return convertToDTO(savedIdea, false);
    }

    @Transactional
    public void deleteIdea(Long id) {
        Idea idea = ideaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Idea not found with id " + id));
        ideaRepository.delete(idea);
    }

    @Transactional
    public IdeaDTO updateIdeaMetadata(Long id, String title, String summary, IdeaStatus status, String tags) {
        Idea idea = ideaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Idea not found with id " + id));
        idea.setTitle(title);
        idea.setSummary(summary);
        idea.setStatus(status);
        idea.setTags(tags);
        Idea savedIdea = ideaRepository.save(idea);
        return convertToDTO(savedIdea, true);
    }

    @Transactional(readOnly = true)
    public DashboardStatsDTO getDashboardStats() {
        long totalIdeas = ideaRepository.count();
        List<Idea> ideas = ideaRepository.findAll();
        long active = ideas.stream().filter(i -> i.getStatus() == IdeaStatus.ACTIVE).count();
        long draft = ideas.stream().filter(i -> i.getStatus() == IdeaStatus.DRAFT).count();
        long completed = ideas.stream().filter(i -> i.getStatus() == IdeaStatus.COMPLETED).count();
        long archived = ideas.stream().filter(i -> i.getStatus() == IdeaStatus.ARCHIVED).count();

        List<IdeaVersion> versions = versionRepository.findAll();
        double avgConfidence = versions.stream()
                .mapToInt(IdeaVersion::getConfidenceScore)
                .average()
                .orElse(0.0);
        avgConfidence = Math.round(avgConfidence * 10.0) / 10.0;

        List<Experiment> experiments = experimentRepository.findAll();
        long totalExps = experiments.size();
        long successExps = experiments.stream().filter(e -> e.getOutcome() == ExperimentOutcome.SUCCESS).count();
        long failureExps = experiments.stream().filter(e -> e.getOutcome() == ExperimentOutcome.FAILURE).count();
        long progressExps = experiments.stream().filter(e -> e.getOutcome() == ExperimentOutcome.IN_PROGRESS).count();

        double successRate = 0.0;
        long completedExps = successExps + failureExps;
        if (completedExps > 0) {
            successRate = (double) successExps / completedExps * 100.0;
            successRate = Math.round(successRate * 10.0) / 10.0;
        }

        java.util.Map<String, Long> statusDist = new java.util.HashMap<>();
        statusDist.put("ACTIVE", active);
        statusDist.put("DRAFT", draft);
        statusDist.put("COMPLETED", completed);
        statusDist.put("ARCHIVED", archived);

        java.util.Map<String, Long> tagDist = new java.util.HashMap<>();
        for (Idea idea : ideas) {
            if (idea.getTags() != null && !idea.getTags().isBlank()) {
                String[] tags = idea.getTags().split(",");
                for (String t : tags) {
                    String cleanTag = t.trim();
                    if (!cleanTag.isEmpty()) {
                        tagDist.put(cleanTag, tagDist.getOrDefault(cleanTag, 0L) + 1);
                    }
                }
            }
        }

        return DashboardStatsDTO.builder()
                .totalIdeas(totalIdeas)
                .averageConfidence(avgConfidence)
                .activeIdeas(active)
                .draftIdeas(draft)
                .completedIdeas(completed)
                .archivedIdeas(archived)
                .totalExperiments(totalExps)
                .successExperiments(successExps)
                .failureExperiments(failureExps)
                .progressExperiments(progressExps)
                .experimentSuccessRate(successRate)
                .statusDistribution(statusDist)
                .tagDistribution(tagDist)
                .build();
    }

    @Transactional(readOnly = true)
    public List<IdeaDTO> getMostImprovedIdeas() {
        List<Idea> allIdeas = ideaRepository.findAll();
        return allIdeas.stream()
                .map(idea -> convertToDTO(idea, false))
                .filter(dto -> dto.getVersionsCount() >= 2)
                .sorted(Comparator.comparingInt(IdeaDTO::getConfidenceGrowth).reversed())
                .limit(5)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public String exportIdeasToCSV() {
        List<Idea> ideas = ideaRepository.findAll();
        StringBuilder csv = new StringBuilder();
        csv.append("ID,Title,Summary,Status,Tags,Bookmarked,Created At,Current Version,Current Confidence,Current Description\n");

        DateTimeFormatter formatter = DateTimeFormatter.ISO_LOCAL_DATE_TIME;
        for (Idea idea : ideas) {
            IdeaDTO dto = convertToDTO(idea, false);
            csv.append(dto.getId()).append(",")
               .append(escapeCSV(dto.getTitle())).append(",")
               .append(escapeCSV(dto.getSummary())).append(",")
               .append(dto.getStatus()).append(",")
               .append(escapeCSV(dto.getTags())).append(",")
               .append(dto.isBookmarked()).append(",")
               .append(dto.getCreatedAt().format(formatter)).append(",")
               .append(dto.getCurrentVersionNumber()).append(",")
               .append(dto.getCurrentConfidenceScore()).append(",")
               .append(escapeCSV(dto.getCurrentDescription())).append("\n");
        }
        return csv.toString();
    }

    private String escapeCSV(String value) {
        if (value == null) {
            return "";
        }
        // Double quotes are escaped by doubling them
        String escaped = value.replace("\"", "\"\"");
        // Wrap in double quotes if there are commas, double quotes, or newlines
        if (escaped.contains(",") || escaped.contains("\"") || escaped.contains("\n") || escaped.contains("\r")) {
            return "\"" + escaped + "\"";
        }
        return escaped;
    }

    private IdeaDTO convertToDTO(Idea idea, boolean includeDetails) {
        List<IdeaVersion> versions = idea.getVersions();
        IdeaVersion latestVersion = versions.isEmpty() ? null : versions.get(versions.size() - 1);

        int currentVersionNumber = latestVersion != null ? latestVersion.getVersionNumber() : 0;
        int currentConfidenceScore = latestVersion != null ? latestVersion.getConfidenceScore() : 0;
        String currentDescription = latestVersion != null ? latestVersion.getDescription() : "";

        int growth = 0;
        if (versions.size() >= 2) {
            IdeaVersion firstVersion = versions.get(0);
            growth = currentConfidenceScore - firstVersion.getConfidenceScore();
        }

        IdeaDTO.IdeaDTOBuilder builder = IdeaDTO.builder()
                .id(idea.getId())
                .title(idea.getTitle())
                .summary(idea.getSummary())
                .status(idea.getStatus())
                .tags(idea.getTags())
                .isBookmarked(idea.isBookmarked())
                .createdAt(idea.getCreatedAt())
                .updatedAt(idea.getUpdatedAt())
                .userId(idea.getUser().getId())
                .username(idea.getUser().getUsername())
                .currentVersionNumber(currentVersionNumber)
                .currentConfidenceScore(currentConfidenceScore)
                .currentDescription(currentDescription)
                .confidenceGrowth(growth)
                .versionsCount(versions.size())
                .commentsCount(idea.getComments().size());

        if (includeDetails) {
            // Include version details (with their experiments)
            builder.versions(versions.stream().map(v -> IdeaVersionDTO.builder()
                    .id(v.getId())
                    .versionNumber(v.getVersionNumber())
                    .description(v.getDescription())
                    .confidenceScore(v.getConfidenceScore())
                    .changeLog(v.getChangeLog())
                    .createdAt(v.getCreatedAt())
                    .experiments(v.getExperiments().stream().map(e -> ExperimentDTO.builder()
                            .id(e.getId())
                            .title(e.getTitle())
                            .description(e.getDescription())
                            .outcome(e.getOutcome())
                            .startDate(e.getStartDate())
                            .endDate(e.getEndDate())
                            .versionId(v.getId())
                            .versionNumber(v.getVersionNumber())
                            .build()).collect(Collectors.toList()))
                    .build()).collect(Collectors.toList()));

            // Include comments
            builder.comments(idea.getComments().stream().map(c -> CommentDTO.builder()
                    .id(c.getId())
                    .content(c.getContent())
                    .createdAt(c.getCreatedAt())
                    .authorName(c.getAuthorName())
                    .build()).collect(Collectors.toList()));
        }

        return builder.build();
    }
}
