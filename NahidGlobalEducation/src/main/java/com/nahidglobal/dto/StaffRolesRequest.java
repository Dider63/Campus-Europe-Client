package com.nahidglobal.dto;

/** Request DTO for StaffRoles operations; preserves the original JSON payload. */
public final class StaffRolesRequest extends RequestPayload {
    public java.util.List<Object> roles() { return listField("roles"); }
}
