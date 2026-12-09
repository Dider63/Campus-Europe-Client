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

class CardImageStorageServiceTest {
    @TempDir Path directory;

    private byte[] png() throws Exception {
        BufferedImage image = new BufferedImage(48, 32, BufferedImage.TYPE_INT_RGB);
        image.setRGB(0, 0, Color.BLUE.getRGB());
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        ImageIO.write(image, "png", bytes);
        return bytes.toByteArray();
    }

    @Test void uploadAndServeRealImage() throws Exception {
        CardImageStorageService service = new CardImageStorageService(directory.toString());
        String path = service.save(new MockMultipartFile("file", "banner.png", "image/png", png()));
        assertTrue(path.matches("/media/images/[0-9a-f-]{36}\\.png"));
        assertDoesNotThrow(() -> service.validateSavedImagePath(path));
        assertNotNull(service.read(path.substring("/media/images/".length())));
    }

    @Test void rejectForgedExtensionAndTraversal() {
        CardImageStorageService service = new CardImageStorageService(directory.toString());
        MockMultipartFile html = new MockMultipartFile("file", "bad.png", "image/png", "<script>bad</script>".getBytes());
        assertThrows(IllegalArgumentException.class, () -> service.save(html));
        assertNull(service.read("../../etc/passwd"));
        assertThrows(IllegalArgumentException.class, () -> service.validateSavedImagePath("https://example.org/img.jpg"));
    }
}
