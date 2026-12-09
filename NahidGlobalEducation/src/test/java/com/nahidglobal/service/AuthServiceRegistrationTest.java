package com.nahidglobal.service;

import com.nahidglobal.repository.AccountRepository;
import com.nahidglobal.repository.CatalogRepository;
import com.nahidglobal.dto.RegisterRequest;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class AuthServiceRegistrationTest {
    @Test void allowsEightCharacterPasswordsAndAssignsOnlyUserRole() {
        AccountRepository accounts = mock(AccountRepository.class);
        CatalogRepository catalog = mock(CatalogRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.encode("Secure12")).thenReturn("hashed");
        when(accounts.createUser(anyString(), anyString(), eq("hashed"), anyString(), eq("ACTIVE"))).thenReturn(40L);
        when(accounts.createApplicant(eq(40L), any(), eq(1L))).thenReturn(5L);
        AuthService auth = new AuthService(accounts, catalog, encoder);
        RegisterRequest request = new RegisterRequest();
        request.putAll(Map.of("fullName", "Test User", "username", "testuser",
             "email", "user@example.test", "password", "Secure12", "nationalityCountryId", 1));
        Map<String, Object> result = auth.register(request);
        assertEquals("USER", result.get("role"));
        verify(accounts).assignRole(40L, "USER", null);
    }

    @Test void rejectsPasswordsShorterThanEightCharacters() {
        AccountRepository accounts = mock(AccountRepository.class);
        CatalogRepository catalog = mock(CatalogRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        AuthService auth = new AuthService(accounts, catalog, encoder);
        RegisterRequest request = new RegisterRequest();
        request.putAll(Map.of("fullName", "Test User", "username", "testuser",
             "email", "user@example.test", "password", "short7", "nationalityCountryId", 1));
        assertThrows(IllegalArgumentException.class, () -> auth.register(request));
        verify(accounts, never()).createUser(anyString(), anyString(), anyString(), anyString(), anyString());
    }
}
