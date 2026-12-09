package com.nahidglobal.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/** Sends appointment confirmation details; SMTP is optional for local development. */
@Service
public class EmailNotificationService {
    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);
    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    private final ObjectProvider<JavaMailSender> senderProvider;
    private final String fromAddress;

    public EmailNotificationService(ObjectProvider<JavaMailSender> senderProvider,
                                    @Value("${app.mail.from:${spring.mail.username:}}") String fromAddress) {
        this.senderProvider = senderProvider;
        this.fromAddress = fromAddress == null ? "" : fromAddress.trim();
    }

    public boolean isConfigured() {
        return senderProvider.getIfAvailable() != null && !fromAddress.isBlank();
    }

    public void sendAppointmentConfirmation(String recipient, String applicantName,
                                             LocalDateTime confirmedDatetime, int durationMinutes,
                                             String meetingLink) {
        if (recipient == null || recipient.isBlank()) {
            log.warn("Appointment is confirmed but no applicant email address is available.");
            return;
        }
        JavaMailSender sender = senderProvider.getIfAvailable();
        if (sender == null || fromAddress.isBlank()) {
            log.warn("SMTP is not configured; appointment confirmation email was not sent to {}.", recipient);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(recipient);
            message.setSubject("Your Nahid Global Education consultation is confirmed");
            message.setText("Dear " + (applicantName == null || applicantName.isBlank() ? "Applicant" : applicantName) + ",\n\n"
                    + "Your consultation with Nahid Global Education has been confirmed.\n\n"
                    + "Date and time: " + (confirmedDatetime == null ? "To be advised" : confirmedDatetime.format(FORMAT)) + " (Asia/Dhaka)\n"
                    + "Duration: " + durationMinutes + " minutes\n"
                    + "Google Meet link: " + meetingLink + "\n\n"
                    + "Please join using the link at the scheduled time. If you need to reschedule, contact our team.\n\n"
                    + "Regards,\nNahid Global Education");
            sender.send(message);
            log.info("Appointment confirmation email sent to {}.", recipient);
        } catch (Exception ex) {
            // Do not undo a staff-confirmed appointment because an email provider is temporarily unavailable.
            log.error("Appointment was confirmed, but confirmation email could not be sent to {}.", recipient, ex);
        }
    }
}
