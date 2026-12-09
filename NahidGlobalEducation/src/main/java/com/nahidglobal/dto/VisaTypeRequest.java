package com.nahidglobal.dto;

/** Request DTO for VisaType operations; preserves the original JSON payload. */
public final class VisaTypeRequest extends RequestPayload {
    public String typeName() { return stringField("typeName"); }
    public String description() { return stringField("description"); }
    public Boolean isActive() { return booleanField("isActive"); }
    public String imagePath() { return stringField("imagePath"); }
}
