package com.gymmanagement.exception;

import org.springframework.http.HttpStatus;

public class ResourceNotFoundException extends ApiException {

    public ResourceNotFoundException(String resource) {
        super(HttpStatus.NOT_FOUND, resource + " not found");
    }

    public ResourceNotFoundException(String resource, Object id) {
        super(HttpStatus.NOT_FOUND, resource + " with id '" + id + "' not found");
    }
}