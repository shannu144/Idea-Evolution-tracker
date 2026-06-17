package com.example.idea_evolution_tracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class IdeaEvolutionTrackerApplication {

	public static void main(String[] args) {
		SpringApplication.run(IdeaEvolutionTrackerApplication.class, args);
	}

}
