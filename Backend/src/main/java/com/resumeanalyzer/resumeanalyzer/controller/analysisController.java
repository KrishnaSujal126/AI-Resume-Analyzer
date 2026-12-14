package com.resumeanalyzer.resumeanalyzer.controller;

import com.resumeanalyzer.resumeanalyzer.entity.analysisRecord;
import com.resumeanalyzer.resumeanalyzer.repository.analysisRepository;
import com.resumeanalyzer.resumeanalyzer.service.aiService;
import com.resumeanalyzer.resumeanalyzer.service.skillMatcher;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/analysis")
public class analysisController {

    private final analysisRepository repository;
    private final aiService ai;

    public analysisController(analysisRepository repository, aiService ai) {
        this.repository = repository;
        this.ai = ai;
    }

    @GetMapping
    public List<Map<String, Object>> history(Authentication authentication) {
        return repository.findByUserEmailOrderBySavedAtDesc(authentication.getName())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> analyze(
            @RequestParam("resume") MultipartFile resume,
            @RequestParam("jobDescription") String jobDescription,
            @RequestParam(value = "jobTitle", defaultValue = "") String jobTitle,
            Authentication authentication) {

        String text;
        try (PDDocument document = Loader.loadPDF(resume.getBytes())) {
            text = new PDFTextStripper().getText(document);
        } catch (IOException e) {
            return error("Could not read this PDF.");
        }

        if (text.isBlank()) {
            return error("No text found in this PDF.");
        }

        skillMatcher.Result result = skillMatcher.match(text, jobDescription);
        if (result.matched().isEmpty() && result.missing().isEmpty()) {
            return error("No known skills found in the job description.");
        }

        analysisRecord saved = repository.save(new analysisRecord(
                authentication.getName(),
                shorten(jobTitle.isBlank() ? "Untitled job" : jobTitle.trim()),
                shorten(String.valueOf(resume.getOriginalFilename())),
                result.score(),
                String.join(",", result.matched()),
                String.join(",", result.missing()),
                suggest(text, jobDescription)));

        return ResponseEntity.ok(toResponse(saved));
    }

    // If the AI fails, the score is still saved
    private String suggest(String resume, String jobDescription) {
        try {
            return ai.ask("Give 3 short resume improvement tips in plain text. "
                    + "Do not suggest adding skills the person does not have.\n"
                    + "RESUME:\n" + resume.replaceAll("\\S+@\\S+|\\+?\\d[\\d -]{8,}\\d", "")
                    + "\nJOB:\n" + jobDescription);
        } catch (RuntimeException e) {
            System.out.println("AI failed: " + e.getMessage());
            return "AI suggestions are unavailable right now.";
        }
    }

    private Map<String, Object> toResponse(analysisRecord record) {
        return Map.of(
                "id", record.getId(),
                "jobTitle", record.getJobTitle(),
                "resumeName", record.getResumeName(),
                "score", record.getScore(),
                "matched", split(record.getMatched()),
                "missing", split(record.getMissing()),
                "savedAt", record.getSavedAt().toString(),
                "suggestions", String.valueOf(record.getSuggestions()));
    }

    private List<String> split(String skills) {
        return skills.isEmpty() ? List.of() : Arrays.asList(skills.split(","));
    }

    private String shorten(String value) {
        return value.length() > 255 ? value.substring(0, 255) : value;
    }

    private ResponseEntity<Map<String, String>> error(String message) {
        return ResponseEntity.badRequest().body(Map.of("message", message));
    }
}