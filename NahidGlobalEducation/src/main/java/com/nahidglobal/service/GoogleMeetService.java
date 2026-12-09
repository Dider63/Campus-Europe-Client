package com.nahidglobal.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nahidglobal.exception.BusinessException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/** Creates a REAL Google Meet space using a Google user's OAuth2 refresh token. */
@Service
public class GoogleMeetService {
    private final String clientId;
    private final String clientSecret;
    private final String refreshToken;
    private final HttpClient client;
    private final ObjectMapper mapper;

    public GoogleMeetService(@Value("${app.google.client-id:}") String clientId,
                             @Value("${app.google.client-secret:}") String clientSecret,
                             @Value("${app.google.refresh-token:}") String refreshToken,
                             ObjectMapper mapper) {
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.refreshToken = refreshToken;
        this.mapper = mapper;
        this.client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    }

    public boolean isConfigured() {
        return !clientId.isBlank() && !clientSecret.isBlank() && !refreshToken.isBlank();
    }

    public String createMeeting() {
        if (!isConfigured()) throw new BusinessException("Google Meet integration is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REFRESH_TOKEN or provide a meeting link manually.");
        try {
            String encoded = "client_id=" + enc(clientId) + "&client_secret=" + enc(clientSecret) +
                "&refresh_token=" + enc(refreshToken) + "&grant_type=refresh_token";
            HttpRequest tokenRequest = HttpRequest.newBuilder(URI.create("https://oauth2.googleapis.com/token"))
                .timeout(Duration.ofSeconds(18)).header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(encoded)).build();
            HttpResponse<String> tokenResponse = client.send(tokenRequest, HttpResponse.BodyHandlers.ofString());
            if (tokenResponse.statusCode() != 200) throw new BusinessException("Google authorization failed. Reconnect the administrator's Google account and verify the Meet scope.");
            JsonNode token = mapper.readTree(tokenResponse.body());
            String accessToken = token.path("access_token").asText("");
            if (accessToken.isBlank()) throw new BusinessException("Google OAuth response has no access token.");
            HttpRequest meetRequest = HttpRequest.newBuilder(URI.create("https://meet.googleapis.com/v2/spaces"))
                .timeout(Duration.ofSeconds(20)).header("Authorization", "Bearer " + accessToken)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{}")) .build();
            HttpResponse<String> meetResponse = client.send(meetRequest, HttpResponse.BodyHandlers.ofString());
            if (meetResponse.statusCode() < 200 || meetResponse.statusCode() >= 300)
                throw new BusinessException("Google Meet could not create a meeting. Verify the Google Meet API is enabled and OAuth permissions are valid.");
            String uri = mapper.readTree(meetResponse.body()).path("meetingUri").asText("");
            if (!uri.matches("https://meet\\.google\\.com/[a-zA-Z0-9-]+/?"))
                throw new BusinessException("Google did not return a valid meeting URL. Appointment was not confirmed.");
            return uri;
        } catch (BusinessException e) { throw e; }
          catch (java.io.IOException e) { throw new BusinessException("Google Meet is temporarily unavailable. Appointment was not confirmed.", e); }
          catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new BusinessException("Google Meet request interrupted; appointment was not confirmed.", e); }
    }

    private static String enc(String value) { return URLEncoder.encode(value, StandardCharsets.UTF_8); }
}
