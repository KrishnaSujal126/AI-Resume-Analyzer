# AI Resume Analyzer

A web app that compares a resume PDF with a job description and shows a match score,
matched skills and missing skills.

## Features
- Signup and login with BCrypt password hashing and session authentication
- PDF text extraction with Apache PDFBox
- Keyword-based skill matching
- Per-user analysis history stored in MySQL

## Tech stack
Java 21, Spring Boot, Spring Security, Spring Data JPA, MySQL, HTML, CSS, JavaScript

## Run locally
1. Start MySQL and create the database: `CREATE DATABASE resume_analyzer;`
2. Set your database password (PowerShell): `$env:DB_PASSWORD="your-password"`
3. In the `Backend` folder run `.\mvnw.cmd spring-boot:run`
4. Serve the project root on `http://localhost:3000` or `http://localhost:5500`
   and open `Frontend/html/index.html`

## How the score works
Score = job description skills found in the resume / all skills found in the job description.
Only skills listed in `skillMatcher.java` are recognised.

## Current limitations
- Keyword matching only; no AI or experience-level analysis
- Scanned (image) PDFs are not supported
- CSRF protection is disabled, so this setup is for local development only
