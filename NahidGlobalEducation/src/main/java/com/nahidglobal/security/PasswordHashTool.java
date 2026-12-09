package com.nahidglobal.security;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/** Utility for producing a BCrypt hash for the first administrator bootstrap SQL. */
public final class PasswordHashTool {
    private PasswordHashTool() {}
    public static void main(String[] args) {
        if (args.length != 1 || args[0].isBlank()) {
            System.err.println("Usage: PasswordHashTool <password>");
            System.exit(2);
        }
        System.out.println(new BCryptPasswordEncoder(12).encode(args[0]));
    }
}
