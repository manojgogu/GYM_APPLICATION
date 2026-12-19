package com.gymmanagement.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AiFormAnalysisService {

    private static final int MAX_FRAMES = 8;
    private static final long MAX_FRAME_BYTES = 2 * 1024 * 1024;

    private final ObjectMapper objectMapper;
    private final RestClient restClient;

    @Value("${ai.analysis.enabled:false}")
    private boolean enabled;

    @Value("${ai.analysis.api-key:}")
    private String apiKey;

    @Value("${ai.analysis.model:gpt-5.4-mini}")
    private String model;

    public AiFormAnalysisService(ObjectMapper objectMapper, RestClient.Builder restClientBuilder) {
        this.objectMapper = objectMapper;
        this.restClient = restClientBuilder.baseUrl("https://api.openai.com/v1").build();
    }

    public FormAnalysisResponse analyze(List<MultipartFile> frames, String exerciseId, String exerciseName) {
        if (!enabled || apiKey == null || apiKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Video analysis is not configured. Set AI_ANALYSIS_ENABLED=true and OPENAI_API_KEY on the backend.");
        }
        if (frames == null || frames.isEmpty() || frames.size() > MAX_FRAMES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload between 1 and 8 sampled video frames.");
        }

        List<Map<String, Object>> content = new ArrayList<>();
        content.add(Map.of("type", "input_text", "text", buildPrompt(exerciseId, exerciseName, frames.size())));
        for (MultipartFile frame : frames) {
            if (frame.isEmpty() || frame.getSize() > MAX_FRAME_BYTES) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Each sampled frame must be under 2 MB.");
            }
            String contentType = frame.getContentType();
            if (contentType != null && !contentType.equalsIgnoreCase(MediaType.IMAGE_JPEG_VALUE)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sampled frames must be JPEG images.");
            }
            try {
                String imageData = Base64.getEncoder().encodeToString(frame.getBytes());
                content.add(Map.of(
                        "type", "input_image",
                        "image_url", "data:image/jpeg;base64," + imageData,
                        "detail", "high"));
            } catch (IOException exception) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not read an uploaded frame.");
            }
        }

        Map<String, Object> request = Map.of(
                "model", model,
                "input", List.of(Map.of(
                        "role", "user",
                        "content", content)),
                "text", Map.of("format", Map.of(
                        "type", "json_schema",
                        "name", "workout_form_review",
                        "strict", true,
                        "schema", responseSchema())));

        try {
            JsonNode response = restClient.post()
                    .uri("/responses")
                    .contentType(MediaType.APPLICATION_JSON)
                    .headers(headers -> headers.setBearerAuth(apiKey))
                    .body(request)
                    .retrieve()
                    .body(JsonNode.class);
            return parseResponse(response, exerciseName);
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "The AI analysis service could not complete the workout review. Check the server API key and try again.");
        }
    }

    private String buildPrompt(String exerciseId, String exerciseName, int frameCount) {
        return "Review these " + frameCount + " time-ordered sampled frames from a workout video. "
                + "The exercise selected by the user is '" + clean(exerciseName) + "' (" + clean(exerciseId) + "). "
                + "Give conservative, practical technique feedback based only on visible evidence. If the body, joints, "
                + "or movement are unclear, say so in the summary and avoid inventing faults, repetitions, or tempo. "
                + "This is general fitness coaching, not medical advice. Return a score from 0 to 100, an approximate "
                + "rep count only if repetitions are clearly visible (otherwise 0), a short tempo description or 'Not clear', "
                + "and 2 to 4 feedback items with status good, warning, or critical. Each correction should explain one concrete cue.";
    }

    private String clean(String value) {
        if (value == null) return "unknown";
        return value.replaceAll("[\\r\\n]", " ").trim().substring(0, Math.min(value.trim().length(), 80));
    }

    private Map<String, Object> responseSchema() {
        Map<String, Object> feedbackItem = Map.of(
                "type", "object",
                "properties", Map.of(
                        "label", Map.of("type", "string"),
                        "status", Map.of("type", "string", "enum", List.of("good", "warning", "critical")),
                        "detail", Map.of("type", "string"),
                        "correction", Map.of("type", "string")),
                "required", List.of("label", "status", "detail", "correction"),
                "additionalProperties", false);
        return Map.of(
                "type", "object",
                "properties", Map.of(
                        "score", Map.of("type", "integer"),
                        "repsDetected", Map.of("type", "integer"),
                        "tempo", Map.of("type", "string"),
                        "summary", Map.of("type", "string"),
                        "feedback", Map.of("type", "array", "items", feedbackItem)),
                "required", List.of("score", "repsDetected", "tempo", "summary", "feedback"),
                "additionalProperties", false);
    }

    private FormAnalysisResponse parseResponse(JsonNode response, String exerciseName) throws IOException {
        if (response == null) throw new IOException("Empty response from analysis service");
        String outputText = null;
        for (JsonNode output : response.path("output")) {
            for (JsonNode item : output.path("content")) {
                if ("output_text".equals(item.path("type").asText())) {
                    outputText = item.path("text").asText();
                    break;
                }
            }
            if (outputText != null) break;
        }
        if (outputText == null || outputText.isBlank()) throw new IOException("Analysis response did not include review text");

        JsonNode review = objectMapper.readTree(outputText);
        List<FormFeedback> feedback = new ArrayList<>();
        int index = 0;
        for (JsonNode item : review.path("feedback")) {
            feedback.add(new FormFeedback(
                    "feedback-" + (++index),
                    item.path("label").asText("Technique"),
                    item.path("status").asText("warning"),
                    item.path("detail").asText("No additional detail provided."),
                    item.path("correction").asText("Use a controlled range of motion.")));
        }

        return new FormAnalysisResponse(
                UUID.randomUUID().toString(),
                exerciseName,
                "backend",
                Math.max(0, Math.min(100, review.path("score").asInt(0))),
                Math.max(0, review.path("repsDetected").asInt(0)),
                review.path("tempo").asText("Not clear"),
                List.of(),
                feedback,
                review.path("summary").asText("Review the visible technique cues below."),
                false,
                Instant.now().toString());
    }

    public record FormAnalysisResponse(
            String id,
            String exercise,
            String source,
            int score,
            int repsDetected,
            String tempo,
            List<Object> landmarks,
            List<FormFeedback> feedback,
            String summary,
            boolean demo,
            String createdAt) {}

    public record FormFeedback(String id, String label, String status, String detail, String correction) {}
}
