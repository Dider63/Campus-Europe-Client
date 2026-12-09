package com.nahidglobal.security;

import com.nahidglobal.security.CustomUserDetailsService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(12); }

    @Bean
    DaoAuthenticationProvider daoAuthenticationProvider(CustomUserDetailsService userDetailsService, PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return provider;
    }

    @Bean
    AuthenticationManager authenticationManager(DaoAuthenticationProvider provider) {
        return new ProviderManager(provider);
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, DaoAuthenticationProvider authenticationProvider) throws Exception {
        CookieCsrfTokenRepository csrfRepository = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfRepository.setCookiePath("/");
        CsrfTokenRequestAttributeHandler csrfHandler = new CsrfTokenRequestAttributeHandler();
        http
            .authenticationProvider(authenticationProvider)
            .csrf(csrf -> csrf.csrfTokenRepository(csrfRepository).csrfTokenRequestHandler(csrfHandler))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                    .sessionFixation(fixation -> fixation.migrateSession()))
            .securityContext(context -> context.securityContextRepository(new HttpSessionSecurityContextRepository()))
            .authorizeHttpRequests(auth -> auth
                    .requestMatchers("/", "/index.html", "/login.html", "/register.html", "/catalog.html", "/visa-details.html", "/css/**", "/js/**", "/images/**", "/media/images/*", "/favicon.ico").permitAll()
                    // Public marketing pages only; account dashboards, document screens, and APIs remain protected.
                    .requestMatchers("/about.html", "/destinations.html", "/study-in-*.html",
                            "/services.html", "/admission-support.html", "/visa-services.html",
                            "/health-insurance.html", "/student-accommodation.html", "/scholarship-guidance.html",
                            "/scholarships.html", "/scholarships-in-*.html", "/courses.html", "/course-*.html",
                            "/blog.html", "/blog-*.html", "/contact.html", "/events.html",
                            "/testimonials.html", "/leadership.html", "/awards.html", "/privacy-policy.html").permitAll()
                    .requestMatchers("/api/auth/csrf", "/api/auth/register", "/api/auth/login").permitAll()
                    .requestMatchers("/api/public-contact", "/api/public/appointments", "/api/countries", "/api/visa-types", "/api/visa-catalog", "/api/visa-rules/*", "/api/visa-rules/*/checklist").permitAll()
                    .requestMatchers("/api/admin/**").hasRole("ADMIN")
                    .requestMatchers("/api/staff/**", "/api/reports/**").hasAnyRole("CONSULTANT", "ADMIN")
                    .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/appointments").hasRole("USER")
                    .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/applications").hasRole("USER")
                    .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/academic-records").hasRole("USER")
                    .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/university-recommendations").hasAnyRole("CONSULTANT", "ADMIN")
                    .requestMatchers(org.springframework.http.HttpMethod.PUT, "/api/documents/*/review").hasAnyRole("CONSULTANT", "ADMIN")
                    .anyRequest().authenticated())
            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable())
            .logout(logout -> logout.disable())
            .exceptionHandling(ex -> ex
                    .authenticationEntryPoint((request, response, authException) -> {
                        response.setStatus(401);
                        response.setContentType("application/json");
                        response.getWriter().write("{\"success\":false,\"message\":\"Authentication required.\"}");
                    })
                    .accessDeniedHandler((request, response, accessDeniedException) -> {
                        response.setStatus(403);
                        response.setContentType("application/json");
                        response.getWriter().write("{\"success\":false,\"message\":\"Access denied.\"}");
                    }));
        return http.build();
    }
}
