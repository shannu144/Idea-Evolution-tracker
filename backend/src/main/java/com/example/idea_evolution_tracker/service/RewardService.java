package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.model.ActivityLog;
import com.example.idea_evolution_tracker.model.Idea;
import com.example.idea_evolution_tracker.model.Notification;
import com.example.idea_evolution_tracker.model.User;
import com.example.idea_evolution_tracker.repository.ActivityLogRepository;
import com.example.idea_evolution_tracker.repository.NotificationRepository;
import com.example.idea_evolution_tracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RewardService {

    private final UserRepository userRepository;
    private final ActivityLogRepository activityRepository;
    private final NotificationRepository notificationRepository;

    @Transactional
    public void rewardUserAction(User user, int pointsToAward, String actionDescription, Idea idea) {
        if (user == null) return;

        // Fetch fresh copy to avoid concurrent session issues
        User activeUser = userRepository.findById(user.getId()).orElse(user);

        // Award points
        activeUser.setPoints(activeUser.getPoints() + pointsToAward);

        // Check for new badges
        String oldBadgesStr = activeUser.getBadges() != null ? activeUser.getBadges() : "";
        Set<String> badges = new HashSet<>(Arrays.asList(oldBadgesStr.split(",")));
        badges.remove(""); // remove empty

        int points = activeUser.getPoints();
        boolean newBadgeAwarded = false;

        if (points >= 50 && !badges.contains("Concept Pioneer")) {
            badges.add("Concept Pioneer");
            newBadgeAwarded = true;
        }
        if (points >= 150 && !badges.contains("Prototyper")) {
            badges.add("Prototyper");
            newBadgeAwarded = true;
        }
        if (points >= 300 && !badges.contains("Master Evaluator")) {
            badges.add("Master Evaluator");
            newBadgeAwarded = true;
        }
        if (points >= 500 && !badges.contains("Innovation Legend")) {
            badges.add("Innovation Legend");
            newBadgeAwarded = true;
        }

        if (newBadgeAwarded) {
            String updatedBadges = badges.stream().collect(Collectors.joining(","));
            activeUser.setBadges(updatedBadges);

            // Notify user
            String alertMsg = "Congratulations! You've earned the badge: " + 
                    badges.stream().filter(b -> !oldBadgesStr.contains(b)).findFirst().orElse("New Rank");
            
            notificationRepository.save(Notification.builder()
                    .message(alertMsg)
                    .user(activeUser)
                    .build());
        }

        userRepository.save(activeUser);

        // Record Activity Log
        activityRepository.save(ActivityLog.builder()
                .action(actionDescription + " (Earned +" + pointsToAward + " pts)")
                .user(activeUser)
                .idea(idea)
                .build());
    }

    @Transactional
    public void logActionWithoutPoints(User user, String actionDescription, Idea idea) {
        if (user == null) return;
        User activeUser = userRepository.findById(user.getId()).orElse(user);
        activityRepository.save(ActivityLog.builder()
                .action(actionDescription)
                .user(activeUser)
                .idea(idea)
                .build());
    }

    @Transactional
    public void notifyUser(User user, String message) {
        if (user == null) return;
        notificationRepository.save(Notification.builder()
                .message(message)
                .user(user)
                .build());
    }
}
