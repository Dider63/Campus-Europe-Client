package com.nahidglobal.dto;

/** Request DTO for Login operations; preserves the original JSON payload. */
public final class LoginRequest extends RequestPayload {
    public String username() { return stringField("username"); }
    public String password() { return stringField("password"); }
}
