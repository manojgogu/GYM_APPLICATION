package com.gymmanagement.service;

import com.gymmanagement.dto.activity.SimpleUserMapper;
import com.gymmanagement.entity.ActivityLog;
import com.gymmanagement.entity.Gym;
import com.gymmanagement.entity.User;
import com.gymmanagement.entity.enums.ActivityType;
import com.gymmanagement.repository.ActivityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    @Transactional
    public void log(Gym gym, User user, ActivityType actionType, String description,
                    String entityType, Long entityId) {
        ActivityLog log = new ActivityLog();
        log.setGym(gym);
        log.setUser(user);
        log.setActionType(actionType);
        log.setDescription(description);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        activityLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<com.gymmanagement.dto.ActivityLogResponse> recent(Long gymId, int limit) {
        return activityLogRepository.findByGymIdOrderByCreatedAtDesc(
                        gymId, PageRequest.of(0, Math.min(limit, 100))).stream()
                .map(a -> new com.gymmanagement.dto.ActivityLogResponse(
                        a.getId(),
                        SimpleUserMapper.userName(a.getUser()),
                        a.getActionType(),
                        a.getDescription(),
                        a.getEntityType(),
                        a.getEntityId(),
                        a.getCreatedAt()))
                .toList();
    }
}