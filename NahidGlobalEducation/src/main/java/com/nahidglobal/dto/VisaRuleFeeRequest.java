package com.nahidglobal.dto;

/** Request DTO for VisaRuleFee operations; preserves the original JSON payload. */
public final class VisaRuleFeeRequest extends RequestPayload {
    public java.math.BigDecimal serviceFee() { return decimalField("serviceFee"); }
    public String currencyCode() { return stringField("currencyCode"); }
    public String changeNote() { return stringField("changeNote"); }
}
