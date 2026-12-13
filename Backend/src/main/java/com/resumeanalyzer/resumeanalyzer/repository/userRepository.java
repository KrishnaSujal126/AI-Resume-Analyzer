
package com.resumeanalyzer.resumeanalyzer.repository;

import com.resumeanalyzer.resumeanalyzer.entity.userEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface userRepository
        extends JpaRepository<userEntity, Long> {

    Optional<userEntity> findByEmail(String email);

    boolean existsByEmail(String email);
}
