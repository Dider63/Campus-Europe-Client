package com.nahidglobal.dto;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class RequestValuesTest {
    @Test
    void requiredTextTrimsAndChecksMaximumLength() {
        assertEquals("Applicant", RequestValues.required(Map.of("name", "  Applicant  "), "name", 20));
        assertThrows(IllegalArgumentException.class, () -> RequestValues.required(Map.of("name", ""), "name", 20));
        assertThrows(IllegalArgumentException.class, () -> RequestValues.required(Map.of("name", "toolong"), "name", 3));
    }

    @Test
    void numericValuesAreParsedAndValidated() {
        assertEquals(12L, RequestValues.requiredLong(Map.of("id", 12), "id"));
        assertThrows(IllegalArgumentException.class, () -> RequestValues.requiredLong(Map.of("id", 0), "id"));
        assertEquals(new BigDecimal("125.50"), RequestValues.decimal(Map.of("fee", "125.50"), "fee"));
        assertThrows(IllegalArgumentException.class, () -> RequestValues.decimal(Map.of("fee", "not-a-number"), "fee"));
    }

    @Test
    void dateAndDateTimeUseIsoFormats() {
        assertEquals(LocalDate.of(2027, 2, 3), RequestValues.date(Map.of("date", "2027-02-03"), "date"));
        assertEquals(LocalDateTime.of(2027, 2, 3, 14, 30), RequestValues.dateTime(Map.of("when", "2027-02-03T14:30"), "when"));
        assertThrows(IllegalArgumentException.class, () -> RequestValues.date(Map.of("date", "03/02/2027"), "date"));
    }

    @Test
    void booleanParserAcceptsBooleanAndOracleFlag() {
        assertTrue(RequestValues.bool(Map.of("active", true), "active", false));
        assertTrue(RequestValues.bool(Map.of("active", "Y"), "active", false));
        assertFalse(RequestValues.bool(Map.of("active", "false"), "active", true));
        assertTrue(RequestValues.bool(Map.of(), "active", true));
    }
}
