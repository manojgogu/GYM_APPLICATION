package com.gymmanagement.repository;

import com.gymmanagement.entity.ActivityLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {

    List<ActivityLog> findByGymIdOrderByCreatedAtDesc(Long gymId, Pageable pageable);

    long countByGymId(Long gymId);
}