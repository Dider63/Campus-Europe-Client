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

/** Private profile photo storage; files are served only by an authenticated, self-only endpoint. */
@Service
public class ProfilePhotoStorageService {
    private static final long MAX_BYTES = 5L * 1024 * 1024;
    private static final long MAX_PIXELS = 20_000_000L;
    private static final Pattern SAFE_FILE = Pattern.compile("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(jpg|png)");
    private final Path root;

    public ProfilePhotoStorageService(@Value("${app.profile-photos.dir:./data/profile-photos}") String directory) {
        root = Path.of(directory).toAbsolutePath().normalize();
    }

    public String save(MultipartFile upload) {
        if (upload == null || upload.isEmpty()) throw new IllegalArgumentException("Choose a PNG or JPEG profile photo.");
        if (upload.getSize() > MAX_BYTES) throw new IllegalArgumentException("Profile photo must be 5 MB or smaller.");
        try {
            byte[] bytes = upload.getBytes();
            if (bytes.length == 0 || bytes.length > MAX_BYTES) throw new IllegalArgumentException("Profile photo must be 5 MB or smaller.");
            boolean png = bytes.length > 8 && (bytes[0] & 255) == 137 && bytes[1] == 80 && bytes[2] == 78 && bytes[3] == 71
                    && bytes[4] == 13 && bytes[5] == 10 && bytes[6] == 26 && bytes[7] == 10;
            boolean jpg = bytes.length > 3 && (bytes[0] & 255) == 255 && (bytes[1] & 255) == 216 && (bytes[2] & 255) == 255;
            if (!png && !jpg) throw new IllegalArgumentException("Only PNG and JPEG images are accepted.");
            try (ImageInputStream stream = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
                if (stream == null) throw new IllegalArgumentException("Invalid image file.");
                Iterator<ImageReader> readers = ImageIO.getImageReaders(stream);
                if (!readers.hasNext()) throw new IllegalArgumentException("Invalid image file.");
                ImageReader reader = readers.next();
                try {
                    reader.setInput(stream);
                    String format = reader.getFormatName().toLowerCase(Locale.ROOT);
                    if ((png && !format.equals("png")) || (jpg && !format.equals("jpeg") && !format.equals("jpg")))
                        throw new IllegalArgumentException("Invalid image format.");
                    long width = reader.getWidth(0), height = reader.getHeight(0);
                    if (width < 1 || height < 1 || width * height > MAX_PIXELS)
                        throw new IllegalArgumentException("Photo dimensions are too large (max 20 megapixels).");
                } finally { reader.dispose(); }
            }
            Files.createDirectories(root);
            String name = UUID.randomUUID() + (png ? ".png" : ".jpg");
            Path tmp = Files.createTempFile(root, "profile-upload-", ".tmp");
            try {
                Files.write(tmp, bytes);
                try { Files.move(tmp, root.resolve(name), StandardCopyOption.ATOMIC_MOVE); }
                catch (AtomicMoveNotSupportedException ex) { Files.move(tmp, root.resolve(name)); }
            } finally { Files.deleteIfExists(tmp); }
            return name;
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store the profile photo.", ex);
        }
    }

    public Resource read(String name) {
        if (!valid(name)) return null;
        try {
            Path file = root.resolve(name).normalize();
            if (!file.startsWith(root) || !Files.isRegularFile(file)) return null;
            Resource resource = new UrlResource(file.toUri());
            return resource.isReadable() ? resource : null;
        } catch (MalformedURLException ex) { return null; }
    }

    public void deleteIfPresent(String name) {
        if (!valid(name)) return;
        try { Files.deleteIfExists(root.resolve(name)); }
        catch (IOException ex) { /* Database remains authoritative; orphan can be cleaned later. */ }
    }

    private boolean valid(String name) { return name != null && SAFE_FILE.matcher(name).matches(); }
}
