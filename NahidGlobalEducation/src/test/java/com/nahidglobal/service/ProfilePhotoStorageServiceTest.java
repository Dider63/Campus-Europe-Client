package com.nahidglobal.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class ProfilePhotoStorageServiceTest {
    @TempDir Path directory;

    private byte[] validPng() throws Exception {
        BufferedImage image = new BufferedImage(64, 64, BufferedImage.TYPE_INT_RGB);
        image.setRGB(0, 0, Color.BLUE.getRGB());
        ByteArrayOutputStream stream = new ByteArrayOutputStream();
        ImageIO.write(image, "png", stream);
        return stream.toByteArray();
    }

    @Test void storesAndServesPhotoOnlyByRandomFilename() throws Exception {
        ProfilePhotoStorageService storage = new ProfilePhotoStorageService(directory.toString());
        String name = storage.save(new MockMultipartFile("file", "photo.png", "image/png", validPng()));
        assertTrue(name.matches("[0-9a-f-]{36}\\.png"));
        assertNotNull(storage.read(name));
        storage.deleteIfPresent(name);
        assertNull(storage.read(name));
    }

    @Test void rejectsNonImagesAndPathTraversal() throws Exception {
        ProfilePhotoStorageService storage = new ProfilePhotoStorageService(directory.toString());
        assertThrows(IllegalArgumentException.class, () -> storage.save(new MockMultipartFile("file", "evil.png", "image/png", "<script>alert(1)</script>".getBytes())));
        assertNull(storage.read("../../.env"));
        storage.deleteIfPresent("../../.env");
        assertNull(storage.read("fake.jpg"));
    }
}
