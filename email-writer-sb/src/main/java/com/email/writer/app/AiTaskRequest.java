package com.email.writer.app;

import java.util.Map;
import lombok.Data;

@Data
public class AiTaskRequest {
    private String task;
    private Map<String, String> inputs;
}
