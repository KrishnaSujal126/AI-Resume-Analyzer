package com.resumeanalyzer.resumeanalyzer.service;

import com.resumeanalyzer.resumeanalyzer.entity.userEntity;
import com.resumeanalyzer.resumeanalyzer.repository.userRepository;

import java.util.Locale;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class userService implements UserDetailsService {

    private final userRepository repository;
    private final PasswordEncoder passwordEncoder;

    public userService(userRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public userEntity registerUser(String name, String email, String password) {
        String cleanEmail = normalize(email);
        if (repository.existsByEmail(cleanEmail)) {
            throw new IllegalArgumentException("Email already registered");
        }
        userEntity user = new userEntity();
        user.setName(name.trim());
        user.setEmail(cleanEmail);
        user.setPassword(passwordEncoder.encode(password));
        return repository.save(user);
    }

    public userEntity findUser(String email) {
        return repository.findByEmail(normalize(email))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    @Override
    public UserDetails loadUserByUsername(String email) {
        userEntity user = findUser(email);
        return User.withUsername(user.getEmail())
                .password(user.getPassword())
                .roles("USER")
                .build();
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}