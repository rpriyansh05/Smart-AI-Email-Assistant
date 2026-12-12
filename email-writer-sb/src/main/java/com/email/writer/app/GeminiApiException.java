package com.email.writer.app;

public class GeminiApiException extends RuntimeException {
    private final int status;

    public GeminiApiException(int status, String message) {
        super(message);
        this.status = status;
    }

    public int getStatus() {
        return status;
    }
}
