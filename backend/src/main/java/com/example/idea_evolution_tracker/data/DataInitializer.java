package com.example.idea_evolution_tracker.data;

import com.example.idea_evolution_tracker.model.*;
import com.example.idea_evolution_tracker.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final IdeaRepository ideaRepository;
    private final IdeaVersionRepository versionRepository;
    private final ExperimentRepository experimentRepository;
    private final CommentRepository commentRepository;

    private final Random random = new Random();

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            System.out.println("Database already contains data. Skipping seeding.");
            return;
        }

        System.out.println("Starting database seeding with sample users and 50 ideas...");

        // Create Seed Users
        User user1 = User.builder().username("dev_alice").email("alice@evolution.com").build();
        User user2 = User.builder().username("founder_bob").email("bob@evolution.com").build();
        User user3 = User.builder().username("investor_charlie").email("charlie@evolution.com").build();
        
        userRepository.saveAll(List.of(user1, user2, user3));
        List<User> users = List.of(user1, user2, user3);

        // Core lists for procedural generation of 50 ideas
        String[] subjects = {
            "AI-Powered", "Decentralized", "Autonomous", "Smart", "Eco-Friendly",
            "Micro", "Hyper-local", "Cloud-Native", "Zero-Trust", "Voice-Enabled"
        };
        
        String[] technologies = {
            "SaaS Platform", "IoT Grid", "Mobile App", "CRM Suite", "Analytics Engine",
            "Supply Chain", "Fitness Tracker", "Waste Manager", "Delivery Fleet", "Learning Hub"
        };

        String[] domains = {
            "for Healthcare", "for Remote Teams", "for Sustainable Farming", "for E-commerce",
            "for Local Gyms", "for Urban Planners", "for Freelancers", "for Pets", "for Seniors", "for Smart Homes"
        };

        String[] tagsPool = {
            "AI", "SaaS", "IoT", "GreenTech", "Blockchain", "Healthcare", 
            "Finance", "Education", "Fitness", "Automation", "Security", "Web"
        };

        // Seed 50 ideas
        for (int i = 1; i <= 55; i++) {
            // Get random user
            User selectedUser = users.get(random.nextInt(users.size()));

            // Generate title, summary, status, tags
            String title = subjects[random.nextInt(subjects.length)] + " " +
                           technologies[random.nextInt(technologies.length)] + " " +
                           domains[random.nextInt(domains.length)] + " (#" + i + ")";
            
            String summary = "A revolutionary concept designed to solve core inefficiencies. " +
                             "This solution automates complex processes and optimizes workflows, " +
                             "making technology accessible and highly affordable.";
            
            IdeaStatus status = IdeaStatus.values()[random.nextInt(IdeaStatus.values().length)];
            
            // Generate 2 random tags
            String tag1 = tagsPool[random.nextInt(tagsPool.length)];
            String tag2 = tagsPool[random.nextInt(tagsPool.length)];
            while (tag1.equals(tag2)) {
                tag2 = tagsPool[random.nextInt(tagsPool.length)];
            }
            String tags = tag1 + "," + tag2;

            boolean isBookmarked = random.nextBoolean();

            Idea idea = Idea.builder()
                    .title(title)
                    .summary(summary)
                    .status(status)
                    .tags(tags)
                    .isBookmarked(isBookmarked)
                    .user(selectedUser)
                    .build();

            // Save Idea to generate ID
            Idea savedIdea = ideaRepository.save(idea);

            // Seed Versions (1 to 4 versions per idea)
            int versionsToCreate = random.nextInt(4) + 1; // 1 to 4
            int startingConfidence = 30 + random.nextInt(35); // 30 to 65
            List<IdeaVersion> createdVersions = new ArrayList<>();

            for (int v = 1; v <= versionsToCreate; v++) {
                int confidence;
                String changeLog;
                if (v == 1) {
                    confidence = startingConfidence;
                    changeLog = "Initial conception and documentation of assumptions.";
                } else if (v == 2) {
                    confidence = startingConfidence + (-10 + random.nextInt(25)); // change by -10 to +15
                    changeLog = "Refined system architecture and gathered initial user responses.";
                } else if (v == 3) {
                    confidence = startingConfidence + (5 + random.nextInt(25)); // increase
                    changeLog = "Fitted prototype and tested tech stack compatibility.";
                } else {
                    confidence = Math.min(100, startingConfidence + (15 + random.nextInt(25))); // significant increase
                    changeLog = "Completed first round of pilot testing with active clients.";
                }
                
                // Keep confidence in bounds [0, 100]
                confidence = Math.max(0, Math.min(100, confidence));

                String description = "Detailed outline of Version " + v + ": Focuses on building MVP parameters. " +
                                     "Key features include user authorization, customizable layout, real-time sync, " +
                                     "and detailed metrics. Built on a modular service structure with H2 backend and standard API endpoints.";

                IdeaVersion version = IdeaVersion.builder()
                        .versionNumber(v)
                        .description(description)
                        .confidenceScore(confidence)
                        .changeLog(changeLog)
                        .idea(savedIdea)
                        .build();

                IdeaVersion savedVersion = versionRepository.save(version);
                createdVersions.add(savedVersion);

                // Seed Experiments for this version (0 to 2 experiments)
                int experimentsToCreate = random.nextInt(3); // 0, 1, or 2
                for (int e = 1; e <= experimentsToCreate; e++) {
                    String expTitle = "Experiment V" + v + " - #" + e;
                    String expDesc = "Testing validation metrics, database response time, and user conversion ratios.";
                    ExperimentOutcome outcome = ExperimentOutcome.values()[random.nextInt(ExperimentOutcome.values().length)];
                    
                    LocalDate start = LocalDate.now().minusDays(30L * v + e * 5L);
                    LocalDate end = outcome == ExperimentOutcome.IN_PROGRESS ? null : start.plusDays(7 + random.nextInt(14));

                    Experiment experiment = Experiment.builder()
                            .title(expTitle)
                            .description(expDesc)
                            .outcome(outcome)
                            .startDate(start)
                            .endDate(end)
                            .version(savedVersion)
                            .build();

                    experimentRepository.save(experiment);
                }
            }
            
            // Assign versions back to idea to complete relationship loading
            savedIdea.setVersions(createdVersions);
            ideaRepository.save(savedIdea);

            // Seed Comments (0 to 3 comments per idea)
            int commentsToCreate = random.nextInt(4); // 0, 1, 2, or 3
            String[] commentPool = {
                "This has huge potential. What technologies are we planning for mobile?",
                "We need to refine the confidence metrics. Version 2 seems like a major improvement.",
                "Let's focus on user testing before writing additional code. Looks solid overall.",
                "Have we considered competitor analysis in the hyper-local domain?"
            };
            String[] authors = {"Alice Smith", "Robert Dow", "Charlie Munger", "Sophia Loren"};

            for (int c = 1; c <= commentsToCreate; c++) {
                Comment comment = Comment.builder()
                        .content(commentPool[random.nextInt(commentPool.length)])
                        .authorName(authors[random.nextInt(authors.length)])
                        .idea(savedIdea)
                        .build();

                commentRepository.save(comment);
            }
        }

        System.out.println("Successfully seeded database with 50+ ideas, versions, experiments, and comments!");
    }
}
