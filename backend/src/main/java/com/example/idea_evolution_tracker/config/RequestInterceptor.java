package com.example.idea_evolution_tracker.config;

import com.example.idea_evolution_tracker.model.EndpointStat;
import com.example.idea_evolution_tracker.repository.EndpointStatRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;

import java.util.Optional;

@Component
public class RequestInterceptor implements HandlerInterceptor {

    @Autowired
    private EndpointStatRepository statRepository;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        // Retrieve the matched path template (e.g., "/api/ideas/{id}") rather than the raw URI (e.g., "/api/ideas/5")
        Object bestMatchingPattern = request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
        if (bestMatchingPattern != null) {
            String path = bestMatchingPattern.toString();
            String method = request.getMethod();

            // Ignore H2 console and error endpoints to avoid cluttering stats
            if (!path.startsWith("/h2-console") && !path.equals("/error")) {
                try {
                    incrementStat(path, method);
                } catch (Exception e) {
                    // Suppress exceptions from stats tracing to avoid failing the main request
                    System.err.println("Failed to record API statistic: " + e.getMessage());
                }
            }
        }
    }

    private synchronized void incrementStat(String endpoint, String method) {
        Optional<EndpointStat> optionalStat = statRepository.findByEndpointAndMethod(endpoint, method);
        if (optionalStat.isPresent()) {
            EndpointStat stat = optionalStat.get();
            stat.setRequestCount(stat.getRequestCount() + 1);
            statRepository.save(stat);
        } else {
            EndpointStat stat = EndpointStat.builder()
                    .endpoint(endpoint)
                    .method(method)
                    .requestCount(1L)
                    .build();
            statRepository.save(stat);
        }
    }
}
