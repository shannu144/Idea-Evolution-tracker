package com.example.idea_evolution_tracker.config;

import com.example.idea_evolution_tracker.model.User;
import com.example.idea_evolution_tracker.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class SecurityInterceptor implements HandlerInterceptor {

    @Autowired
    private AuthService authService;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String method = request.getMethod();
        String path = request.getRequestURI();

        // Allow CORS preflights, H2 console, error pages, and auth endpoints without tokens
        if ("OPTIONS".equalsIgnoreCase(method) || 
            path.startsWith("/h2-console") || 
            path.equals("/error") || 
            path.startsWith("/api/auth")) {
            return true;
        }

        // State-modifying endpoints or reading details require authorization
        // We will make POST, PUT, DELETE operations protected
        if ("POST".equalsIgnoreCase(method) || "PUT".equalsIgnoreCase(method) || "DELETE".equalsIgnoreCase(method)) {
            String authHeader = request.getHeader("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                User user = authService.resolveUser(token);
                if (user != null) {
                    request.setAttribute("currentUser", user);
                    return true;
                }
            }
            
            // Reject unauthorized modification requests
            response.setStatus(HttpStatus.UNAUTHORIZED.value());
            response.getWriter().write("{\"error\": \"Unauthorized\", \"message\": \"Authentication is required for this action.\"}");
            response.setContentType("application/json");
            return false;
        }

        // For GET requests, we try to resolve the user if the token is present, but do not block if it's missing
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            User user = authService.resolveUser(token);
            if (user != null) {
                request.setAttribute("currentUser", user);
            }
        }

        return true;
    }
}
