package com.nahidglobal.dto;

/** Request DTO for DocumentReview operations; preserves the original JSON payload. */
public final class DocumentReviewRequest extends RequestPayload {
    public String reviewStatus() { return stringField("reviewStatus"); }
    public String reviewNote() { return stringField("reviewNote"); }
}
