package com.gymmanagement.service;

import com.gymmanagement.dto.NotificationResponse;
import com.gymmanagement.entity.Gym;
import com.gymmanagement.entity.Notification;
import com.gymmanagement.entity.enums.NotificationType;
import com.gymmanagement.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional
    public Notification create(Gym gym, NotificationType type, String title, String message) {
        Notification notification = new Notification();
        notification.setGym(gym);
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        return notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> list(Long gymId) {
        return notificationRepository.findTop20ByGymIdOrderByCreatedAtDesc(gymId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(Long gymId) {
        return notificationRepository.countByGymIdAndReadFalse(gymId);
    }

    @Transactional
    public void markAllRead(Long gymId) {
        notificationRepository.markAllRead(gymId);
    }

    private NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(
                n.getId(), n.getType(), n.getTitle(), n.getMessage(), n.isRead(), n.getCreatedAt());
    }
}