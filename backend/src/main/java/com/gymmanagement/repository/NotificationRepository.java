package com.gymmanagement.repository;

import com.gymmanagement.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findTop20ByGymIdOrderByCreatedAtDesc(Long gymId);

    long countByGymIdAndReadFalse(Long gymId);

    @Modifying
    @Query("update Notification n set n.read = true where n.gym.id = :gymId and n.read = false")
    void markAllRead(@Param("gymId") Long gymId);

    void deleteByCreatedAtBefore(LocalDateTime before);
}