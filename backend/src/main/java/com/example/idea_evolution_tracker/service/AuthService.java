package com.example.idea_evolution_tracker.service;

import com.example.idea_evolution_tracker.dto.UserAuthResponse;
import com.example.idea_evolution_tracker.dto.UserLoginRequest;
import com.example.idea_evolution_tracker.dto.UserRegisterRequest;
import com.example.idea_evolution_tracker.exception.ResourceNotFoundException;
import com.example.idea_evolution_tracker.model.ActivityLog;
import com.example.idea_evolution_tracker.model.User;
import com.example.idea_evolution_tracker.model.UserRole;
import com.example.idea_evolution_tracker.model.UserSession;
import com.example.idea_evolution_tracker.repository.ActivityLogRepository;
import com.example.idea_evolution_tracker.repository.UserRepository;
import com.example.idea_evolution_tracker.repository.UserSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final UserSessionRepository sessionRepository;
    private final ActivityLogRepository activityRepository;

    @Transactional
    public UserAuthResponse register(UserRegisterRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new IllegalArgumentException("Username is already taken");
        }

        String hashedPassword = hashPassword(request.getPassword());
        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(hashedPassword)
                .role(UserRole.USER)
                .points(20) // 20 welcome points!
                .streakCount(1)
                .lastActiveDate(LocalDate.now())
                .badges("Welcome Pioneer")
                .build();

        User savedUser = userRepository.save(user);

        // Audit Log
        activityRepository.save(ActivityLog.builder()
                .action("Registered a new account")
                .user(savedUser)
                .build());

        // Generate Token
        String token = generateToken(savedUser);

        return convertToAuthResponse(savedUser, token);
    }

    @Transactional
    public UserAuthResponse login(UserLoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("Invalid username or password"));

        String hashed = hashPassword(request.getPassword());
        if (!user.getPassword().equals(hashed)) {
            throw new IllegalArgumentException("Invalid username or password");
        }

        // Update streaks
        LocalDate today = LocalDate.now();
        if (user.getLastActiveDate() != null) {
            if (user.getLastActiveDate().isBefore(today)) {
                if (user.getLastActiveDate().equals(today.minusDays(1))) {
                    user.setStreakCount(user.getStreakCount() + 1); // increment streak
                } else if (user.getLastActiveDate().isBefore(today.minusDays(1))) {
                    user.setStreakCount(1); // reset streak
                }
            }
        } else {
            user.setStreakCount(1);
        }
        user.setLastActiveDate(today);

        // Award login points
        user.setPoints(user.getPoints() + 2); // 2 points per daily login
        
        // Audit Log
        activityRepository.save(ActivityLog.builder()
                .action("Logged into the application")
                .user(user)
                .build());

        User savedUser = userRepository.save(user);
        String token = generateToken(savedUser);

        return convertToAuthResponse(savedUser, token);
    }

    @Transactional
    public void logout(String token) {
        sessionRepository.findByToken(token).ifPresent(sessionRepository::delete);
    }

    @Transactional(readOnly = true)
    public User resolveUser(String token) {
        if (token == null || token.isBlank()) return null;
        
        UserSession session = sessionRepository.findByToken(token).orElse(null);
        if (session == null) return null;

        if (session.getExpiryTime().isBefore(LocalDateTime.now())) {
            // Delete expired session
            sessionRepository.delete(session);
            return null;
        }

        return session.getUser();
    }

    private String generateToken(User user) {
        String token = UUID.randomUUID().toString();
        UserSession session = UserSession.builder()
                .token(token)
                .user(user)
                .expiryTime(LocalDateTime.now().plusDays(7)) // 7-day session
                .build();
        sessionRepository.save(session);
        return token;
    }

    private String hashPassword(String password) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(password.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception ex) {
            throw new RuntimeException("Error hashing password", ex);
        }
    }

    private UserAuthResponse convertToAuthResponse(User user, String token) {
        return UserAuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .points(user.getPoints())
                .streakCount(user.getStreakCount())
                .badges(user.getBadges())
                .build();
    }
}
