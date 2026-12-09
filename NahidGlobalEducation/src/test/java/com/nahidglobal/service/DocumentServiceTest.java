package com.nahidglobal.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class DocumentServiceTest {
    @Test void validatesSignaturesRatherThanClaimedExtensions() {
        assertTrue(DocumentService.matchesSignature("%PDF-1.4".getBytes(), "pdf"));
        assertFalse(DocumentService.matchesSignature("not really a pdf".getBytes(), "pdf"));
        assertTrue(DocumentService.matchesSignature("hello document".getBytes(), "txt"));
        assertFalse(DocumentService.matchesSignature(new byte[]{0,1,2,3}, "txt"));
        assertFalse(DocumentService.matchesSignature("PKuntrusted fake".getBytes(), "docx"));
    }
}
