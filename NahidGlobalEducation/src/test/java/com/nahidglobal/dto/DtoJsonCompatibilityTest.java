package com.nahidglobal.dto;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/** Verify that typed DTOs keep the existing browser API JSON contract. */
class DtoJsonCompatibilityTest {
    private final ObjectMapper mapper = new ObjectMapper();

    @Test void registerPayloadDeserializesFromPlainObject() throws Exception {
        RegisterRequest body = mapper.readValue("""
                {"fullName":"Test User","username":"tester","email":"user@example.test",
                 "password":"Secure123","nationalityCountryId":42,"phone":null}
                """, RegisterRequest.class);
        assertEquals("Test User", body.fullName());
        assertEquals(42L, body.nationalityCountryId());
        assertTrue(body.containsKey("phone"));
        assertNull(body.get("phone"));
        assertFalse(body.containsKey("unknownField"));
    }

    @Test void partialUpdateDistinguishesNullFromOmitted() throws Exception {
        VisaRuleRequest request = mapper.readValue("{\"serviceFee\":null}", VisaRuleRequest.class);
        assertTrue(request.containsKey("serviceFee"));
        assertFalse(request.containsKey("currencyCode"));
    }

    @Test void typedResponseUsesOriginalWireFieldNames() throws Exception {
        JsonNode registration = mapper.readTree(mapper.writeValueAsString(
                new RegisterResponse(101, 501, "tester", "USER")));
        assertEquals(101L, registration.get("userId").asLong());
        assertEquals("USER", registration.get("role").asText());
        assertEquals(4, registration.size());

        JsonNode draft = mapper.readTree(mapper.writeValueAsString(
                new ApplicationCreatedResponse(88, "DRAFT")));
        assertEquals(88L, draft.get("applicationId").asLong());
        assertEquals("DRAFT", draft.get("currentStatus").asText());
        assertEquals(2, draft.size());
    }
}
