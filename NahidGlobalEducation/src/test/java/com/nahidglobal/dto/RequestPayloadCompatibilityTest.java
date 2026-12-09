package com.nahidglobal.dto;

import org.junit.jupiter.api.Test;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;

class RequestPayloadCompatibilityTest {
    @Test void preservesMissingVsExplicitNullOnPartialUpdates() {
        VisaRuleRequest request = new VisaRuleRequest();
        assertFalse(request.containsKey("serviceFee"));
        request.put("serviceFee", null);
        assertTrue(request.containsKey("serviceFee"));
        assertNull(request.serviceFee());
    }

    @Test void exposesTypedFieldsWithoutLosingOriginalMapValues() {
        RegisterRequest request = new RegisterRequest();
        request.putAll(Map.of("fullName", "Test User", "nationalityCountryId", 42L));
        assertEquals("Test User", request.fullName());
        assertEquals(42L, request.nationalityCountryId());
        assertEquals(42L, request.get("nationalityCountryId"));
    }

    @Test void typedResponsesKeepOriginalJsonPropertyNames() {
        RegisterResponse response = RegisterResponse.from(Map.of("userId", 11L,
                "applicantId", 5L, "username", "tester", "role", "USER"));
        assertEquals(11L, response.userId());
        assertEquals("USER", response.role());
        assertEquals(3L, ApplicationCreatedResponse.from(Map.of("applicationId", 3L,
                "currentStatus", "DRAFT")).applicationId());
    }
}
