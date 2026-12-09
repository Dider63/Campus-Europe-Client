package com.nahidglobal;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class NahidGlobalApplication {
    public static void main(String[] args) {
        SpringApplication.run(NahidGlobalApplication.class, args);
    }
}
