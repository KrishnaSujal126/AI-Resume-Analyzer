package com.resumeanalyzer.resumeanalyzer.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "analyses")
public class analysisRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userEmail;
    private String jobTitle;
    private String resumeName;
    private int score;

    @Column(length = 1000)
    private String matched;

    @Column(length = 1000)
    private String missing;

    private Instant savedAt;

    @Column(columnDefinition = "TEXT")
    private String suggestions;

    public analysisRecord() {
    }

    public analysisRecord(String userEmail, String jobTitle, String resumeName,
                          int score, String matched, String missing, String suggestions) {
        this.userEmail = userEmail;
        this.jobTitle = jobTitle;
        this.resumeName = resumeName;
        this.score = score;
        this.matched = matched;
        this.missing = missing;
        this.suggestions = suggestions;
        this.savedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getJobTitle() { return jobTitle; }
    public String getResumeName() { return resumeName; }
    public int getScore() { return score; }
    public String getMatched() { return matched; }
    public String getMissing() { return missing; }
    public Instant getSavedAt() { return savedAt; }
    public String getSuggestions() { return suggestions; }
}