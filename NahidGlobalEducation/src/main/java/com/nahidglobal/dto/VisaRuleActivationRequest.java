package com.nahidglobal.dto;

/** Request DTO for VisaRuleActivation operations; preserves the original JSON payload. */
public final class VisaRuleActivationRequest extends RequestPayload {
    public Boolean isActive() { return booleanField("isActive"); }
    public String updateNote() { return stringField("updateNote"); }
}
