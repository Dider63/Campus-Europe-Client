package com.nahidglobal.dto;

/** Request DTO for UniversityRecommendation operations; preserves the original JSON payload. */
public final class UniversityRecommendationRequest extends RequestPayload {
    public Long applicantId() { return longField("applicantId"); }
    public Long academicRecordId() { return longField("academicRecordId"); }
    public String recommendationNote() { return stringField("recommendationNote"); }
    public java.util.List<Object> universities() { return listField("universities"); }
}
