package com.nahidglobal.service;

import com.nahidglobal.dto.ProfileUpdateRequest;
import com.nahidglobal.repository.AccountRepository;
import com.nahidglobal.repository.CatalogRepository;
import com.nahidglobal.security.CurrentUser;
import com.nahidglobal.dto.RequestValues;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class ProfileService {
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private final AccountRepository accountRepository;
    private final CatalogRepository catalogRepository;
    private final ProfilePhotoStorageService photoStorage;
    public ProfileService(AccountRepository accountRepository, CatalogRepository catalogRepository, ProfilePhotoStorageService photoStorage) {
        this.accountRepository = accountRepository;
        this.catalogRepository = catalogRepository;
        this.photoStorage = photoStorage;
    }

    public org.springframework.core.io.Resource photo() {
        String filename = accountRepository.profilePhotoFilename(CurrentUser.id());
        org.springframework.core.io.Resource resource = photoStorage.read(filename);
        if (resource == null) throw new com.nahidglobal.exception.ResourceNotFoundException("Profile photo not found.");
        return resource;
    }

    public String photoContentType() {
        String filename = accountRepository.profilePhotoFilename(CurrentUser.id());
        return filename != null && filename.endsWith(".png") ? "image/png" : "image/jpeg";
    }

    public Map<String, Object> uploadPhoto(org.springframework.web.multipart.MultipartFile file) {
        long userId = CurrentUser.id();
        String filename = photoStorage.save(file);
        try {
            String old = accountRepository.profilePhotoFilename(userId);
            accountRepository.updateProfilePhotoFilename(userId, filename);
            photoStorage.deleteIfPresent(old);
            return accountRepository.profile(userId);
        } catch (RuntimeException e) {
            photoStorage.deleteIfPresent(filename);
            throw e;
        }
    }

    public void removePhoto() {
        long userId = CurrentUser.id();
        String old = accountRepository.profilePhotoFilename(userId);
        accountRepository.updateProfilePhotoFilename(userId, null);
        photoStorage.deleteIfPresent(old);
    }
    public Map<String, Object> get() { return accountRepository.profile(CurrentUser.id()); }

    @Transactional
    public Map<String, Object> update(ProfileUpdateRequest body) {
        long userId = CurrentUser.id();
        String name = RequestValues.required(body, "fullName", 150);
        String email = RequestValues.required(body, "email", 254).toLowerCase(Locale.ROOT);
        if (!EMAIL.matcher(email).matches()) throw new IllegalArgumentException("Enter a valid email address.");
        String phone = RequestValues.text(body, "phone");
        if (phone != null && phone.length() > 30) throw new IllegalArgumentException("Phone must be at most 30 characters.");
        accountRepository.updateBasicProfile(userId, name, email);
        if (CurrentUser.hasRole("USER")) {
            Long nationality = RequestValues.longValue(body, "nationalityCountryId");
            if (nationality == null) nationality = accountRepository.applicantNationality(userId);
            catalogRepository.assertActiveCountry(nationality);
            accountRepository.updateApplicantProfile(userId, phone, nationality);
        }
        return accountRepository.profile(userId);
    }
}
