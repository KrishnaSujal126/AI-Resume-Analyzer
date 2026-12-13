package com.resumeanalyzer.resumeanalyzer.repository;

import com.resumeanalyzer.resumeanalyzer.entity.analysisRecord;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface analysisRepository extends JpaRepository<analysisRecord, Long> {

    List<analysisRecord> findByUserEmailOrderBySavedAtDesc(String userEmail);
}