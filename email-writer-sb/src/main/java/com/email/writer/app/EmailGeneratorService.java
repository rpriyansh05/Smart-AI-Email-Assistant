package com.email.writer.app;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.netty.channel.ChannelOption;
import io.netty.handler.timeout.ReadTimeoutException;
import java.time.Duration;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicLong;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientRequestException;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Flux;
import reactor.netty.http.client.HttpClient;

@Service
public class EmailGeneratorService {

    private static final Logger log = LoggerFactory.getLogger(EmailGeneratorService.class);
    private static final int MAX_OUTPUT_TOKENS = 256;
    private static final Duration STREAM_IDLE_TIMEOUT = Duration.ofSeconds(70);

    private final WebClient webClient;
    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String model;

    public EmailGeneratorService(
            @Value("${gemini.api.base-url}") String baseUrl,
            @Value("${gemini.api.key:}") String apiKey,
            @Value("${gemini.model}") String model,
            ObjectMapper objectMapper) {
        this.apiKey = apiKey;
        this.model = model;
        this.objectMapper = objectMapper;

        HttpClient httpClient = HttpClient.create()
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 5_000)
                .responseTimeout(Duration.ofSeconds(60));

        this.webClient = WebClient.builder()
                .baseUrl(baseUrl)
                .clientConnector(new org.springframework.http.client.reactive.ReactorClientHttpConnector(httpClient))
                .build();
    }

    public String generateEmailReply(String userMessage, String tone) {
        validateRequest(userMessage);
        long requestStartedAt = System.nanoTime();
        try {
            Map<String, Object> requestBody = buildRequestBody(userMessage, tone);
            String response = webClient.post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/v1beta/models/{model}:generateContent")
                            .build(model))
                    .header("x-goog-api-key", apiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .timeout(Duration.ofSeconds(65))
                    .block(Duration.ofSeconds(70));
            log.info("Gemini generateContent response received in {} ms (model={})",
                    elapsedMillis(requestStartedAt), model);

            JsonNode root = objectMapper.readTree(response);
            JsonNode text = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
            if (text.isMissingNode() || text.asText().isBlank()) {
                throw new GeminiApiException(502, "Gemini returned no email text. Please try again.");
            }
            return text.asText();
        } catch (WebClientResponseException ex) {
            HttpStatusCode status = ex.getStatusCode();
            log.warn("Gemini API returned HTTP {} after {} ms for model {}",
                    status.value(), elapsedMillis(requestStartedAt), model);
            throw mapGeminiStatus(status.value());
        } catch (WebClientRequestException ex) {
            if (ex.getCause() instanceof ReadTimeoutException) {
                log.warn("Gemini API response timed out after {} ms for model {}",
                        elapsedMillis(requestStartedAt), model);
                throw new GeminiApiException(504, "The Gemini API timed out. Please try again.");
            }
            log.warn("Gemini API request failed after {} ms for model {}",
                    elapsedMillis(requestStartedAt), model);
            throw new GeminiApiException(502, "Could not connect to the Gemini API. Check network and service availability.");
        } catch (GeminiApiException ex) {
            throw ex;
        } catch (Exception ex) {
            if (ex instanceof java.util.concurrent.TimeoutException
                    || ex.getCause() instanceof java.util.concurrent.TimeoutException) {
                log.warn("Gemini API request timed out");
                throw new GeminiApiException(504, "The Gemini API timed out. Please try again.");
            }
            log.warn("Gemini response could not be processed: {}", ex.getClass().getSimpleName());
            throw new GeminiApiException(502, "The Gemini API response was invalid.");
        }
    }

    public Map<String, Object> processTask(String task, Map<String, String> inputs) {
        if (task == null || task.isBlank() || inputs == null || inputs.isEmpty()) {
            throw new GeminiApiException(400, "A task and its input fields are required.");
        }
        if (apiKey == null || apiKey.isBlank()) {
            throw new GeminiApiException(503, "AI service is not configured. Set GEMINI_API_KEY in the server environment.");
        }
        String inputJson;
        try {
            inputJson = objectMapper.writeValueAsString(inputs);
        } catch (JsonProcessingException exception) {
            throw new GeminiApiException(400, "The supplied task inputs are invalid.");
        }
        String prompt = "You are a careful email productivity assistant. Task: " + task + ".\n"
                + "Use only facts present in the supplied input. Never invent names, dates, qualifications, actions, or company facts. "
                + "For email writing, return a JSON object with string fields subject and body. For email analysis, return a JSON object with useful named fields, arrays for lists, and null or 'Not provided' for missing facts. "
                + "Keep language natural, clear, and specific to the context. For safety analysis, assess potential warning signs only and state that sender authenticity is not verified.\n"
                + "Input JSON:\n" + inputJson;
        try {
            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                    "generationConfig", Map.of("maxOutputTokens", 1400, "responseMimeType", "application/json",
                            "thinkingConfig", Map.of("thinkingLevel", "low")));
            String response = webClient.post()
                    .uri(uriBuilder -> uriBuilder.path("/v1beta/models/{model}:generateContent").build(model))
                    .header("x-goog-api-key", apiKey).contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody).retrieve().bodyToMono(String.class)
                    .timeout(Duration.ofSeconds(65)).block(Duration.ofSeconds(70));
            JsonNode root = objectMapper.readTree(response);
            String generated = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText();
            if (generated.isBlank()) throw new GeminiApiException(502, "Gemini returned no content. Please try again.");
            JsonNode result = objectMapper.readTree(generated);
            if (!result.isObject()) throw new GeminiApiException(502, "Gemini returned an invalid structured response.");
            Map<String, Object> values = new LinkedHashMap<>();
            result.fields().forEachRemaining(entry -> values.put(entry.getKey(), objectMapper.convertValue(entry.getValue(), Object.class)));
            return values;
        } catch (WebClientResponseException exception) {
            throw mapGeminiStatus(exception.getStatusCode().value());
        } catch (GeminiApiException exception) {
            throw exception;
        } catch (Exception exception) {
            log.warn("Gemini task response could not be processed: {}", exception.getClass().getSimpleName());
            throw new GeminiApiException(502, "The AI response could not be processed. Please try again.");
        }
    }

    public Flux<String> streamEmailReply(String userMessage, String tone) {
        validateRequest(userMessage);
        Map<String, Object> requestBody = buildRequestBody(userMessage, tone);

        return Flux.defer(() -> {
            long requestStartedAt = System.nanoTime();
            AtomicLong firstChunkMillis = new AtomicLong(-1);
            AtomicLong chunkCount = new AtomicLong();

            return webClient.post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/v1beta/models/{model}:streamGenerateContent")
                            .queryParam("alt", "sse")
                            .build(model))
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.TEXT_EVENT_STREAM)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToFlux(new ParameterizedTypeReference<ServerSentEvent<String>>() {})
                    .map(ServerSentEvent::data)
                    .filter(Objects::nonNull)
                    .map(this::extractStreamText)
                    .filter(text -> !text.isBlank())
                    .switchIfEmpty(Flux.<String>error(new GeminiApiException(
                            502, "Gemini returned no email text. Please try again.")))
                    .doOnNext(text -> {
                        firstChunkMillis.compareAndSet(-1, elapsedMillis(requestStartedAt));
                        chunkCount.incrementAndGet();
                    })
                    .timeout(STREAM_IDLE_TIMEOUT)
                    .doOnComplete(() -> log.info(
                            "Gemini stream completed in {} ms (firstTextMs={}, chunks={}, model={})",
                            elapsedMillis(requestStartedAt), firstChunkMillis.get(), chunkCount.get(), model))
                    .onErrorMap(WebClientResponseException.class, exception -> {
                        log.warn("Gemini stream returned HTTP {} after {} ms for model {}",
                                exception.getStatusCode().value(), elapsedMillis(requestStartedAt), model);
                        return mapGeminiStatus(exception.getStatusCode().value());
                    })
                    .onErrorMap(WebClientRequestException.class, exception -> {
                        if (hasCause(exception, ReadTimeoutException.class)) {
                            log.warn("Gemini stream timed out after {} ms for model {}",
                                    elapsedMillis(requestStartedAt), model);
                            return new GeminiApiException(504, "The Gemini API timed out. Please try again.");
                        }
                        log.warn("Gemini stream request failed after {} ms for model {}",
                                elapsedMillis(requestStartedAt), model);
                        return new GeminiApiException(
                                502, "Could not connect to the Gemini API. Check network and service availability.");
                    })
                    .onErrorMap(TimeoutException.class, exception -> {
                        log.warn("Gemini stream timed out after {} ms for model {}",
                                elapsedMillis(requestStartedAt), model);
                        return new GeminiApiException(504, "The Gemini API timed out. Please try again.");
                    })
                    .doOnError(exception -> {
                        if (!(exception instanceof GeminiApiException)) {
                            log.warn("Gemini stream failed after {} ms for model {} ({})",
                                    elapsedMillis(requestStartedAt), model, exception.getClass().getSimpleName());
                        }
                    });
        });
    }

    private void validateRequest(String userMessage) {
        if (userMessage == null || userMessage.isBlank()) {
            throw new GeminiApiException(400, "Email content is required.");
        }
        if (apiKey == null || apiKey.isBlank()) {
            throw new GeminiApiException(
                    503,
                    "AI service is not configured. Set GEMINI_API_KEY in the server environment.");
        }
    }

    private Map<String, Object> buildRequestBody(String userMessage, String tone) {
        String replyTone = tone == null || tone.isBlank() ? "professional" : tone.trim();
        String prompt = "Reply to the email below in a concise, " + replyTone
                + " tone. Address its key points, do not invent facts, omit a subject line, "
                + "and aim for 3-5 sentences.\n\nEmail:\n" + userMessage;

        return Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of(
                        "maxOutputTokens", MAX_OUTPUT_TOKENS,
                        "thinkingConfig", Map.of("thinkingLevel", "low")
                )
        );
    }

    private String extractStreamText(String eventData) {
        if (eventData == null || eventData.isBlank() || "[DONE]".equals(eventData)) {
            return "";
        }
        try {
            JsonNode root = objectMapper.readTree(eventData);
            JsonNode parts = root.path("candidates").path(0).path("content").path("parts");
            StringBuilder text = new StringBuilder();
            if (parts.isArray()) {
                parts.forEach(part -> {
                    if (part.hasNonNull("text")) {
                        text.append(part.path("text").asText());
                    }
                });
            }
            return text.toString();
        } catch (JsonProcessingException exception) {
            throw new GeminiApiException(502, "Gemini returned an invalid streaming response.");
        }
    }

    private boolean hasCause(Throwable exception, Class<? extends Throwable> causeType) {
        for (Throwable cause = exception; cause != null; cause = cause.getCause()) {
            if (causeType.isInstance(cause)) {
                return true;
            }
        }
        return false;
    }

    private long elapsedMillis(long startedAt) {
        return Duration.ofNanos(System.nanoTime() - startedAt).toMillis();
    }

    private GeminiApiException mapGeminiStatus(int status) {
        return switch (status) {
            case 400 -> new GeminiApiException(400, "Gemini rejected the request as invalid.");
            case 401 -> new GeminiApiException(401, "Gemini authentication failed. Verify GEMINI_API_KEY.");
            case 403 -> new GeminiApiException(403,
                    "Gemini access is forbidden. Enable the Generative Language API, verify API key restrictions and project billing, and confirm model access.");
            case 404 -> new GeminiApiException(404,
                    "The configured Gemini model was not found. Set GEMINI_MODEL to an enabled supported model.");
            case 429 -> new GeminiApiException(429,
                    "Gemini rate limit reached. Wait briefly and try again.");
            case 500, 503 -> new GeminiApiException(502,
                    "Gemini is temporarily unavailable. Try again later.");
            default -> new GeminiApiException(502,
                    "Gemini returned an unexpected upstream error.");
        };
    }
}
