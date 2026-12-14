package com.resumeanalyzer.resumeanalyzer.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

public class skillMatcher {

    public record Result(int score, List<String> matched, List<String> missing) {
    }

    // Skill name -> spellings to search for. Add more skills here.
    private static final Map<String, List<String>> SKILLS = new LinkedHashMap<>();

    static {
        add("Java", "java");
        add("Python", "python");
        add("C++", "c++");
        add("JavaScript", "javascript");
        add("TypeScript", "typescript");
        add("HTML", "html", "html5");
        add("CSS", "css", "css3");
        add("Bootstrap", "bootstrap");
        add("React", "react", "react.js", "reactjs");
        add("Node.js", "node.js", "nodejs");
        add("Spring Boot", "spring boot", "springboot");
        add("Spring Security", "spring security");
        add("Hibernate", "hibernate");
        add("REST API", "rest api", "rest apis", "restful");
        add("SQL", "sql");
        add("MySQL", "mysql");
        add("MongoDB", "mongodb");
        add("Git", "git");
        add("GitHub", "github");
        add("Docker", "docker");
        add("Kotlin", "kotlin");
        add("AWS", "aws", "amazon web services");
        add("Data Structures", "data structures", "dsa");
        add("OOP", "oop", "oops", "object oriented", "object-oriented");
        add("Communication", "communication");
    }

    private static void add(String name, String... spellings) {
        SKILLS.put(name, List.of(spellings));
    }

    public static Result match(String resume, String jobDescription) {
        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();

        SKILLS.forEach((name, spellings) -> {
            if (contains(jobDescription, spellings)) {
                (contains(resume, spellings) ? matched : missing).add(name);
            }
        });

        int total = matched.size() + missing.size();
        int score = total == 0 ? 0 : Math.round(matched.size() * 100f / total);
        return new Result(score, matched, missing);
    }

    private static boolean contains(String text, List<String> spellings) {
        String clean = text.replaceAll("\\s+", " ");
        return spellings.stream().anyMatch(word -> Pattern
                .compile("(?<![A-Za-z0-9])" + Pattern.quote(word) + "(?![A-Za-z0-9+#])",
                        Pattern.CASE_INSENSITIVE)
                .matcher(clean)
                .find());
    }
}