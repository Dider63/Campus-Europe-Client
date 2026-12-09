package com.nahidglobal.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nahidglobal.exception.BusinessException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class GoogleMeetServiceTest {
    @Test void refusesToInventMeetingLinkWhenNotConnected() {
        GoogleMeetService service = new GoogleMeetService("", "", "", new ObjectMapper());
        assertFalse(service.isConfigured());
        BusinessException problem = assertThrows(BusinessException.class, service::createMeeting);
        assertTrue(problem.getMessage().contains("not configured"));
    }
}
