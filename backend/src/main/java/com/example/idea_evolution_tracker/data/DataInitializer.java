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
    private final TaskRepository taskRepository;
    private final MilestoneRepository milestoneRepository;
    private final ActivityLogRepository activityRepository;
    private final NotificationRepository notificationRepository;

    private final Random random = new Random();

    // SHA-256 hash for the string "password"
    private static final String SEED_PASSWORD_HASH = "5e88370073483e0116b41d8190d7966b07d0fbf957f4080f68a44753b185e12f";

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            System.out.println("Database already contains data. Skipping seeding.");
            return;
        }

        System.out.println("Starting advanced database seeding...");

        // Create Seed Users
        User user1 = User.builder()
                .username("dev_alice")
                .email("alice@evolution.com")
                .password(SEED_PASSWORD_HASH)
                .role(UserRole.ADMIN)
                .points(420)
                .streakCount(5)
                .badges("Welcome Pioneer,Concept Pioneer,Prototyper,Master Evaluator")
                .lastActiveDate(LocalDate.now())
                .build();

        User user2 = User.builder()
                .username("founder_bob")
                .email("bob@evolution.com")
                .password(SEED_PASSWORD_HASH)
                .role(UserRole.USER)
                .points(160)
                .streakCount(3)
                .badges("Welcome Pioneer,Concept Pioneer,Prototyper")
                .lastActiveDate(LocalDate.now())
                .build();

        User user3 = User.builder()
                .username("investor_charlie")
                .email("charlie@evolution.com")
                .password(SEED_PASSWORD_HASH)
                .role(UserRole.USER)
                .points(45)
                .streakCount(1)
                .badges("Welcome Pioneer")
                .lastActiveDate(LocalDate.now())
                .build();
        
        userRepository.saveAll(List.of(user1, user2, user3));
        List<User> users = List.of(user1, user2, user3);

        // Subjects, technologies, domains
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

        String[] categories = {"SaaS", "Hardware", "Mobile", "Fintech", "GreenTech", "Security", "Agriculture"};

        // Seed 50 ideas
        for (int i = 1; i <= 52; i++) {
            User selectedUser = users.get(random.nextInt(users.size()));

            String title = subjects[random.nextInt(subjects.length)] + " " +
                           technologies[random.nextInt(technologies.length)] + " " +
                           domains[random.nextInt(domains.length)] + " (#" + i + ")";
            
            String summary = "An automated concept designed to solve core workflow inefficiencies in the market.";
            
            IdeaStatus status = IdeaStatus.values()[random.nextInt(IdeaStatus.values().length)];
            IdeaPriority priority = IdeaPriority.values()[random.nextInt(IdeaPriority.values().length)];
            MaturityStage maturity = MaturityStage.values()[random.nextInt(MaturityStage.values().length)];

            String tag1 = tagsPool[random.nextInt(tagsPool.length)];
            String tag2 = tagsPool[random.nextInt(tagsPool.length)];
            while (tag1.equals(tag2)) {
                tag2 = tagsPool[random.nextInt(tagsPool.length)];
            }
            String tags = tag1 + "," + tag2;

            boolean isBookmarked = random.nextBoolean();
            boolean isPinned = i <= 3; // Pin the first 3 ideas
            boolean isPublic = random.nextInt(10) < 8; // 80% public
            boolean isDeleted = false; // standard active

            String swotStrengths = "First-mover advantage in this domain. Low upfront maintenance costs. Strong organic customer interest.";
            String swotWeaknesses = "Dependence on hardware sensor latency. High initial R&D effort. Complex local compliance rules.";
            String swotOpportunities = "Expand with custom API integrations for corporate grids. Potential venture backing.";
            String swotThreats = "Competitor cloning speed. Fluctuating component pricing. Change in cloud subscription rates.";
            String riskAssessment = "Medium Risk. High technology validation is required, but market risk is low.";
            String estimatedEffort = (random.nextInt(6) + 2) + " weeks";

            Idea idea = Idea.builder()
                    .title(title)
                    .summary(summary)
                    .status(status)
                    .priority(priority)
                    .maturityStage(maturity)
                    .tags(tags)
                    .category(categories[random.nextInt(categories.length)])
                    .isBookmarked(isBookmarked)
                    .isPinned(isPinned)
                    .isPublic(isPublic)
                    .isDeleted(isDeleted)
                    .swotStrengths(swotStrengths)
                    .swotWeaknesses(swotWeaknesses)
                    .swotOpportunities(swotOpportunities)
                    .swotThreats(swotThreats)
                    .riskAssessment(riskAssessment)
                    .estimatedEffort(estimatedEffort)
                    .progressPercentage(10 + random.nextInt(81))
                    .user(selectedUser)
                    .build();

            Idea savedIdea = ideaRepository.save(idea);

            // Seed Versions (1 to 3 versions)
            int versionsToCreate = random.nextInt(3) + 1;
            int startingConfidence = 30 + random.nextInt(35);
            List<IdeaVersion> createdVersions = new ArrayList<>();

            for (int v = 1; v <= versionsToCreate; v++) {
                int confidence = Math.max(0, Math.min(100, startingConfidence + (v - 1) * 15 + random.nextInt(10)));
                String changeLog = v == 1 ? "Initial Concept Formulation" : "Refined hypothesis based on validation round " + (v-1);

                String description = "This is Version " + v + " description snapshot detailing specifications. " +
                                     "We verified data latency averages under 200ms, set up database triggers, " +
                                     "and optimized request interceptor logging to persist dashboard metrics.";

                IdeaVersion version = IdeaVersion.builder()
                        .versionNumber(v)
                        .description(description)
                        .confidenceScore(confidence)
                        .changeLog(changeLog)
                        .idea(savedIdea)
                        .build();

                IdeaVersion savedVersion = versionRepository.save(version);
                createdVersions.add(savedVersion);

                // Seed Experiments (0 to 1 per version)
                if (random.nextBoolean()) {
                    String expTitle = "Validation trial v" + v;
                    String expDesc = "Testing core latency and database transactions under load.";
                    ExperimentOutcome outcome = ExperimentOutcome.values()[random.nextInt(ExperimentOutcome.values().length)];
                    LocalDate start = LocalDate.now().minusDays(15L * v);

                    Experiment experiment = Experiment.builder()
                            .title(expTitle)
                            .description(expDesc)
                            .outcome(outcome)
                            .startDate(start)
                            .endDate(outcome == ExperimentOutcome.IN_PROGRESS ? null : start.plusDays(5))
                            .lessonsLearned("Verified H2 database can handle standard operations under 50ms latency.")
                            .version(savedVersion)
                            .build();

                    experimentRepository.save(experiment);
                }
            }
            
            savedIdea.setVersions(createdVersions);
            ideaRepository.save(savedIdea);

            // Seed Comments (0 to 2 comments)
            int commentsToCreate = random.nextInt(3);
            String[] commentPool = {
                "This is extremely promising. SWOT factors look highly accurate.",
                "Let's focus on prototyping before writing complex validation layers.",
                "How does the risk assessment map to the estimated implementation effort?"
            };
            for (int c = 0; c < commentsToCreate; c++) {
                User commentAuthor = users.get(random.nextInt(users.size()));
                Comment comment = Comment.builder()
                        .content(commentPool[random.nextInt(commentPool.length)])
                        .authorName(commentAuthor.getUsername())
                        .idea(savedIdea)
                        .build();
                commentRepository.save(comment);
            }

            // Seed Tasks (2 to 4 Kanban tasks)
            int tasksToCreate = random.nextInt(3) + 2;
            for (int t = 1; t <= tasksToCreate; t++) {
                TaskStatus taskStatus = TaskStatus.values()[random.nextInt(TaskStatus.values().length)];
                IdeaPriority taskPriority = IdeaPriority.values()[random.nextInt(IdeaPriority.values().length)];
                
                Task task = Task.builder()
                        .title("Milestone Task #" + t)
                        .description("Automate system tests, configure JWT security filters, and map local storage drafts.")
                        .status(taskStatus)
                        .priority(taskPriority)
                        .dueDate(LocalDate.now().plusDays(5 + t * 3L))
                        .idea(savedIdea)
                        .version(createdVersions.get(random.nextInt(createdVersions.size())))
                        .build();
                taskRepository.save(task);
            }

            // Seed Milestones (1 to 2 roadmap milestones)
            int milestonesToCreate = random.nextInt(2) + 1;
            for (int m = 1; m <= milestonesToCreate; m++) {
                Milestone milestone = Milestone.builder()
                        .title("Roadmap Target " + m)
                        .description("Achieve prototype deployment and test user signups.")
                        .targetDate(LocalDate.now().plusWeeks(m * 3L))
                        .completed(random.nextBoolean())
                        .idea(savedIdea)
                        .build();
                milestoneRepository.save(milestone);
            }

            // Seed Activity Logs (1 log per idea)
            activityRepository.save(ActivityLog.builder()
                    .action("Evolved concept parameter to " + maturity)
                    .user(selectedUser)
                    .idea(savedIdea)
                    .build());
        }

        // Seed a few Notifications for dev_alice
        notificationRepository.save(Notification.builder()
                .message("Bob commented on your idea: AI-Powered IoT Grid")
                .user(user1)
                .build());
        notificationRepository.save(Notification.builder()
                .message("You earned the Master Evaluator achievement badge!")
                .user(user1)
                .build());

        System.out.println("Advanced seeding completed successfully!");
    }
}
