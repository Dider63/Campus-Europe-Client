package com.nahidglobal.dto;

/** Request DTO for ChecklistItem operations; preserves the original JSON payload. */
public final class ChecklistItemRequest extends RequestPayload {
    public String itemName() { return stringField("itemName"); }
    public String itemDescription() { return stringField("itemDescription"); }
    public Boolean isActive() { return booleanField("isActive"); }
}
