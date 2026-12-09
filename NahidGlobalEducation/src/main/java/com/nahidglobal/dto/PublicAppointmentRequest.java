package com.nahidglobal.dto;

/** Public, no-account appointment request. */
public final class PublicAppointmentRequest extends RequestPayload {
    public String name() { return stringField("name"); }
    public String email() { return stringField("email"); }
    public java.time.LocalDateTime requestedDatetime() { return dateTimeField("requestedDatetime"); }
}
