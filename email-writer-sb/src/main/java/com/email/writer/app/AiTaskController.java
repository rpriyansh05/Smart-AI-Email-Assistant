package com.email.writer.app;

import java.util.Map;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@AllArgsConstructor
public class AiTaskController {
    private final EmailGeneratorService emailGeneratorService;

    @PostMapping("/process")
    public ResponseEntity<Map<String, Object>> process(@RequestBody AiTaskRequest request) {
        return ResponseEntity.ok(emailGeneratorService.processTask(request.getTask(), request.getInputs()));
    }
}
