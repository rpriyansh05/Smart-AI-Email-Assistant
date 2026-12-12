package com.email.writer.app;

import lombok.AllArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@RestController
@RequestMapping("/api/email")
@AllArgsConstructor
public class EmailGeneratorController {

    private final EmailGeneratorService emailGeneratorService;

    @PostMapping("/generate")
    public ResponseEntity<String> generateEmail(@RequestBody EmailRequest emailRequest) {
        String response = emailGeneratorService.generateEmailReply(
                emailRequest.getMessage(), emailRequest.getTone()
        );
        return ResponseEntity.ok(response);
    }

    @PostMapping(value = "/generate/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<Flux<ServerSentEvent<String>>> generateEmailStream(@RequestBody EmailRequest emailRequest) {
        try {
            Flux<ServerSentEvent<String>> stream = emailGeneratorService.streamEmailReply(
                            emailRequest.getMessage(), emailRequest.getTone())
                    .map(chunk -> ServerSentEvent.builder(chunk).event("token").build())
                    .onErrorResume(GeminiApiException.class, exception ->
                            Flux.just(ServerSentEvent.<String>builder(exception.getMessage()).event("error").build()));
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_EVENT_STREAM)
                    .body(stream);
        } catch (GeminiApiException exception) {
            Flux<ServerSentEvent<String>> errorStream = Flux.just(
                    ServerSentEvent.<String>builder(exception.getMessage()).event("error").build());
            return ResponseEntity.status(exception.getStatus())
                    .contentType(MediaType.TEXT_EVENT_STREAM)
                    .body(errorStream);
        }
    }
}
