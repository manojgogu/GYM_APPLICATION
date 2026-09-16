package com.gymmanagement.service;

import com.gymmanagement.dto.settings.AppSettingsRequest;
import com.gymmanagement.dto.settings.AppSettingsResponse;
import com.gymmanagement.dto.settings.GymSettingsRequest;
import com.gymmanagement.dto.settings.GymSettingsResponse;
import com.gymmanagement.dto.settings.ProfileRequest;
import com.gymmanagement.dto.settings.ProfileResponse;
import com.gymmanagement.dto.settings.SettingsResponse;
import com.gymmanagement.entity.Gym;
import com.gymmanagement.entity.User;
import com.gymmanagement.exception.BadRequestException;
import com.gymmanagement.repository.GymRepository;
import com.gymmanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class SettingsService {

    private final GymRepository gymRepository;
    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public SettingsResponse getSettings() {
        Gym gym = currentUserService.gym();
        User user = currentUserService.user();
        return new SettingsResponse(toGymResponse(gym), toProfileResponse(user), toAppResponse(gym));
    }

    @Transactional
    public GymSettingsResponse updateGym(GymSettingsRequest request) {
        Gym gym = currentUserService.gym();
        gym.setName(request.name().trim());
        gym.setPhone(request.phone());
        gym.setEmail(request.email());
        gym.setAddress(request.address());
        gym.setCity(request.city());
        gym.setState(request.state());
        gym.setPinCode(request.pinCode());
        gymRepository.save(gym);
        return toGymResponse(gym);
    }

    @Transactional
    public ProfileResponse updateProfile(ProfileRequest request) {
        User user = currentUserService.user();
        if (!user.getEmail().equalsIgnoreCase(request.email())) {
            userRepository.findByEmailIgnoreCase(request.email())
                    .filter(existing -> !existing.getId().equals(user.getId()))
                    .ifPresent(existing -> {
                        throw new BadRequestException("This email is already in use");
                    });
        }
        user.setName(request.name().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPhone(request.phone());
        userRepository.save(user);
        return toProfileResponse(user);
    }

    @Transactional
    public AppSettingsResponse updateAppSettings(AppSettingsRequest request) {
        Gym gym = currentUserService.gym();
        gym.setCurrency(request.currency());
        gym.setDateFormat(request.dateFormat());
        gym.setNotifyExpiring(request.expiringSoonNotification());
        gym.setNotifyExpired(request.expiredNotification());
        gym.setNotifyPayment(request.paymentNotification());
        gymRepository.save(gym);
        return toAppResponse(gym);
    }

    private GymSettingsResponse toGymResponse(Gym gym) {
        return new GymSettingsResponse(
                gym.getId(), gym.getName(), gym.getPhone(), gym.getEmail(),
                gym.getAddress(), gym.getCity(), gym.getState(), gym.getPinCode(),
                gym.getCurrency(), gym.getDateFormat());
    }

    private ProfileResponse toProfileResponse(User user) {
        return new ProfileResponse(user.getId(), user.getName(), user.getEmail(), user.getPhone(), user.getRole());
    }

    private AppSettingsResponse toAppResponse(Gym gym) {
        return new AppSettingsResponse(
                gym.getCurrency(), gym.getDateFormat(),
                gym.isNotifyExpiring(), gym.isNotifyExpired(), gym.isNotifyPayment());
    }
}