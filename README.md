# AI Resume Analyzer

A web app that compares a resume PDF with a job description, shows a match score
and gives AI suggestions to improve the resume.

## Features
- Signup and login with BCrypt and session authentication
- PDF text extraction with Apache PDFBox
- Keyword-based match score with matched and missing skills
- Resume improvement tips using the Gemini API
- Per-user analysis history in MySQL

## Tech stack
Java 21, Spring Boot, Spring Security, Spring Data JPA, MySQL, HTML, CSS, JavaScript

## Run locally
1. Start MySQL and run `CREATE DATABASE resume_analyzer;`
2. Set the environment variables `DB_PASSWORD` and `GEMINI_API_KEY`
3. In the `Backend` folder run `.\mvnw.cmd spring-boot:run`
4. Serve the project root on `http://localhost:3000` and open `Frontend/html/index.html`

## Limitations
- The score is based only on a fixed list of skills
- Scanned PDFs are not supported
- Resume text is sent to Google's Gemini API (only email and phone patterns are removed)
- CSRF protection is disabled, so this is for local development only