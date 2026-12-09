package com.nahidglobal.dto;

/** Request DTO for Country operations; preserves the original JSON payload. */
public final class CountryRequest extends RequestPayload {
    public String countryName() { return stringField("countryName"); }
    public String destinationCode() { return stringField("destinationCode"); }
    public Boolean isActive() { return booleanField("isActive"); }
    public String imagePath() { return stringField("imagePath"); }
}
