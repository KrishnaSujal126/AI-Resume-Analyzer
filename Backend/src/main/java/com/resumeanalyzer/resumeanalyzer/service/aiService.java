package com.resumeanalyzer.resumeanalyzer.service;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class aiService {

    @Value("${gemini.api.key:}")
    private String apiKey;

    public String ask(String question) {
        Map<?, ?> response = RestClient.create()
                .post()
                .uri("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent")
                .header("x-goog-api-key", apiKey)
                .body(Map.of("contents",
                        List.of(Map.of("parts", List.of(Map.of("text", question))))))
                .retrieve()
                .body(Map.class);

        Map<?, ?> candidate = (Map<?, ?>) ((List<?>) response.get("candidates")).get(0);
        Map<?, ?> content = (Map<?, ?>) candidate.get("content");
        Map<?, ?> part = (Map<?, ?>) ((List<?>) content.get("parts")).get(0);
        return (String) part.get("text");
    }
}