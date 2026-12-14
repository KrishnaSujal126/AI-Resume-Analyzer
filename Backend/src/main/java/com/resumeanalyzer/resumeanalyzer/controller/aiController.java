package com.resumeanalyzer.resumeanalyzer.controller;

import com.resumeanalyzer.resumeanalyzer.service.aiService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class aiController {

    private final aiService ai;

    public aiController(aiService ai) {
        this.ai = ai;
    }

    @GetMapping("/api/ai/test")
    public String test() {
        return ai.ask("Give one tip to improve a fresher resume.");
    }
}