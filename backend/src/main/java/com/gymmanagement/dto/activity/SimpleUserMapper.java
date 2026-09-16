package com.gymmanagement.dto.activity;

import com.gymmanagement.entity.User;

public final class SimpleUserMapper {

    private SimpleUserMapper() {
    }

    public static String userName(User user) {
        return user == null ? "System" : user.getName();
    }
}