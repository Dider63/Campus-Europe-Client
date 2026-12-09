package com.nahidglobal.controller;

import com.nahidglobal.service.CardImageStorageService;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/media/images")
public class CardImageController {
    private final CardImageStorageService storage;
    public CardImageController(CardImageStorageService storage) { this.storage = storage; }

    @GetMapping("/{filename:.+}")
    public ResponseEntity<Resource> display(@PathVariable String filename) {
        Resource resource = storage.read(filename);
        if (resource == null) return ResponseEntity.notFound().build();
        MediaType type = filename.endsWith(".png") ? MediaType.IMAGE_PNG : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok().contentType(type).cacheControl(CacheControl.maxAge(7, TimeUnit.DAYS).cachePublic())
                .header("X-Content-Type-Options", "nosniff").body(resource);
    }
}
