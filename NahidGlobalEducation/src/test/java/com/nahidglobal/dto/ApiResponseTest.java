package com.nahidglobal.dto;

import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class ApiResponseTest {
    @Test
    void errorResponseCanUseTheEndpointPayloadType() {
        ApiResponse<Map<String, Object>> response = ApiResponse.error("Invalid credentials.");

        assertFalse(response.success());
        assertEquals("Invalid credentials.", response.message());
        assertNull(response.data());
        assertNotNull(response.timestamp());
    }
}
