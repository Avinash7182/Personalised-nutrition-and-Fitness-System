package com.capstone.healthprofile.repository;

import com.capstone.healthprofile.entity.HealthProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HealthProfileRepository extends JpaRepository<HealthProfile, Long> {
    Optional<HealthProfile> findTopByUserIdOrderByUpdatedAtDesc(Long userId);
    List<HealthProfile> findAllByUserIdOrderByCreatedAtAsc(Long userId);
}
