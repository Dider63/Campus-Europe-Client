package com.nahidglobal.controller;

import com.nahidglobal.dto.ProfileUpdateRequest;
import com.nahidglobal.dto.ApiResponse;
import com.nahidglobal.service.ProfileService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final ProfileService service;
    public ProfileController(ProfileService service) { this.service = service; }
    @GetMapping("/photo")
    public org.springframework.http.ResponseEntity<org.springframework.core.io.Resource> photo() {
        org.springframework.core.io.Resource photo = service.photo();
        return org.springframework.http.ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.parseMediaType(service.photoContentType()))
                .cacheControl(org.springframework.http.CacheControl.noStore())
                .header("X-Content-Type-Options", "nosniff")
                .body(photo);
    }

    @org.springframework.web.bind.annotation.PostMapping(value = "/photo", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Map<String, Object>> uploadPhoto(@org.springframework.web.bind.annotation.RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        return ApiResponse.ok("Profile photo saved.", service.uploadPhoto(file));
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/photo")
    public ApiResponse<Void> removePhoto() {
        service.removePhoto();
        return ApiResponse.ok("Profile photo removed.");
    }

    @GetMapping public ApiResponse<Map<String, Object>> profile() { return ApiResponse.ok("Profile.", service.get()); }
    @PutMapping public ApiResponse<Map<String, Object>> update(@RequestBody ProfileUpdateRequest body) {
        return ApiResponse.ok("Profile updated.", service.update(body));
    }
}
