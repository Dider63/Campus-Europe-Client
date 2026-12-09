package com.nahidglobal.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertTrue;

class DemoPasswordHashesTest {
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @Test
    void repairScriptHashesMatchTheDocumentedTemporaryPasswords() {
        assertTrue(encoder.matches("Ayesha@2026!", "$2a$12$vLD0DgQ39YG.A3Kdv5BiX.4sppelUV/ExCT.kX5yt/rRESs5gH7LK"));
        assertTrue(encoder.matches("Nabil@2026!", "$2a$12$ZeKEbcIRvYI6ftevg50Bm.FzNz1LeIZKTV/CAmGM5cMFhQk3Y28Aq"));
        assertTrue(encoder.matches("Farhan@2026!", "$2a$12$k9MRc1VD5huuyZzZCBcWluZIog0eWK.c2jFZJd0YeRV8r9PX7C0AS"));
        assertTrue(encoder.matches("Mim@2026!", "$2a$12$GU8B.E4UxQGBRJ.0u9WXqOoyPmMyUUrsTToMzcmcitvGEXlSwvigi"));
    }
}
