package com.nahidglobal.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.AtomicMoveNotSupportedException;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
public class CardImageStorageService {
    private static final long MAX_BYTES = 5L * 1024 * 1024;
    private static final long MAX_PIXELS = 20_000_000L;
    private static final Pattern SAFE_NAME = Pattern.compile("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(jpg|png)");
    private final Path root;

    public CardImageStorageService(@Value("${app.card-images.dir:./data/card-images}") String directory) {
        this.root = Path.of(directory).toAbsolutePath().normalize();
    }

    public String save(MultipartFile upload) {
        if (upload == null || upload.isEmpty()) throw new IllegalArgumentException("Choose a PNG or JPEG image.");
        if (upload.getSize() > MAX_BYTES) throw new IllegalArgumentException("Image must be 5 MB or smaller.");
        try {
            byte[] data = upload.getBytes();
            if (data.length == 0 || data.length > MAX_BYTES) throw new IllegalArgumentException("Image must be 5 MB or smaller.");
            boolean png = data.length > 8 && (data[0] & 255) == 137 && data[1] == 80 && data[2] == 78 && data[3] == 71
                    && data[4] == 13 && data[5] == 10 && data[6] == 26 && data[7] == 10;
            boolean jpeg = data.length > 3 && (data[0] & 255) == 255 && (data[1] & 255) == 216 && (data[2] & 255) == 255;
            if (!png && !jpeg) throw new IllegalArgumentException("Only PNG and JPEG images are accepted.");
            // Decode image headers: do not trust a browser-supplied MIME type or extension.
            try (ImageInputStream stream = ImageIO.createImageInputStream(new ByteArrayInputStream(data))) {
                if (stream == null) throw new IllegalArgumentException("Invalid image file.");
                Iterator<ImageReader> readers = ImageIO.getImageReaders(stream);
                if (!readers.hasNext()) throw new IllegalArgumentException("Invalid image file.");
                ImageReader reader = readers.next();
                try {
                    reader.setInput(stream);
                    String format = reader.getFormatName().toLowerCase(Locale.ROOT);
                    if ((png && !format.equals("png")) || (jpeg && !format.equals("jpeg") && !format.equals("jpg")))
                        throw new IllegalArgumentException("Invalid image format.");
                    long width = reader.getWidth(0), height = reader.getHeight(0);
                    if (width < 1 || height < 1 || width * height > MAX_PIXELS)
                        throw new IllegalArgumentException("Image dimensions are too large (max 20 megapixels).");
                } finally { reader.dispose(); }
            }
            Files.createDirectories(root);
            String name = UUID.randomUUID() + (png ? ".png" : ".jpg");
            Path destination = root.resolve(name);
            Path temp = Files.createTempFile(root, "upload-", ".tmp");
            try {
                Files.write(temp, data);
                try {
                    Files.move(temp, destination, StandardCopyOption.ATOMIC_MOVE);
                } catch (AtomicMoveNotSupportedException ex) {
                    Files.move(temp, destination);
                }
            } finally { Files.deleteIfExists(temp); }
            return "/media/images/" + name;
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store the image file.", ex);
        }
    }

    public void validateSavedImagePath(String path) {
        if (path == null || !path.startsWith("/media/images/"))
            throw new IllegalArgumentException("Invalid image path. Upload the image using the admin form.");
        String filename = path.substring("/media/images/".length());
        if (!SAFE_NAME.matcher(filename).matches() || !Files.isRegularFile(root.resolve(filename)))
            throw new IllegalArgumentException("Saved image not found. Please upload the image again.");
    }

    public Resource read(String filename) {
        if (filename == null || !SAFE_NAME.matcher(filename).matches()) return null;
        try {
            Path file = root.resolve(filename).normalize();
            if (!file.startsWith(root) || !Files.isRegularFile(file)) return null;
            Resource resource = new UrlResource(file.toUri());
            return resource.isReadable() ? resource : null;
        } catch (MalformedURLException ex) { return null; }
    }
}
