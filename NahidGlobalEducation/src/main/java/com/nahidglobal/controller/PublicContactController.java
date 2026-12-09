package com.nahidglobal.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/** Only the organisation's configured public numbers are exposed (never user profile phones). */
@RestController
public class PublicContactController {
    @Value("${app.public-contact-phone:01819-851900}")
    private String publicPhone;

    @Value("${app.public-whatsapp-phone:+370 660 65627}")
    private String publicWhatsapp;

    private static String cleanPhone(String supplied) {
        if (supplied == null) return "";
        String digits = supplied.replaceAll("\\D", "");
        if (digits.length() < 8 || digits.length() > 15) return "";
        return supplied.trim().startsWith("+") ? "+" + digits : digits;
    }

    @GetMapping("/api/public-contact")
    public ResponseEntity<Map<String, String>> getPublicContact() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(Map.of(
            "phone", cleanPhone(publicPhone),
            "whatsapp", cleanPhone(publicWhatsapp)
        ));
    }
}
