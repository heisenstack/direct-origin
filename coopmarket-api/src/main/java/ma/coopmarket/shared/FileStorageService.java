package ma.coopmarket.shared;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

/**
 * File storage service — saves uploaded images to local filesystem.
 * Upload directory is created on startup. Relative paths resolve
 * from the JVM working directory (project root when running via mvnw).
 */
@Slf4j
@Service
public class FileStorageService {

    private final Path uploadDir;

    public FileStorageService(@Value("${app.upload-dir:./uploads}") String uploadPath) {
        this.uploadDir = Paths.get(uploadPath).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadDir);
            log.info("Upload directory ready: {}", this.uploadDir);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory: " + uploadPath, e);
        }
    }

    /**
     * Store a file in the given subdirectory. Returns the relative URL path.
     *
     * @param file         the multipart file to store
     * @param subdirectory subdirectory inside uploadDir, e.g. "products/3"
     * @param filename     base filename without extension, e.g. "image"
     * @return public URL path e.g. "/uploads/products/3/image.jpg"
     */
    public String storeFile(MultipartFile file, String subdirectory, String filename) {
        if (file == null || file.isEmpty()) {
            log.warn("storeFile called with null or empty file — skipping");
            return null;
        }

        try {
            Path targetDir = uploadDir.resolve(subdirectory);
            Files.createDirectories(targetDir);

            String originalFilename = file.getOriginalFilename();
            String extension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }

            String storedFilename = filename + extension;
            Path targetPath = targetDir.resolve(storedFilename);

            log.info("Storing file: originalName={} size={} bytes → {}",
                    originalFilename, file.getSize(), targetPath);

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            log.info("File stored successfully: {}", targetPath);

            return "/uploads/" + subdirectory + "/" + storedFilename;
        } catch (IOException e) {
            log.error("Failed to store file in {}/{}: {}", subdirectory, filename, e.getMessage(), e);
            throw new RuntimeException("Failed to store file: " + e.getMessage(), e);
        }
    }

    public Path getUploadDir() {
        return uploadDir;
    }
}
