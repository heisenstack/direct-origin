package ma.coopmarket.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

/**
 * Configures Spring MVC to serve uploaded files from the local filesystem
 * at the /uploads/** URL path. Without this handler, images saved by
 * FileStorageService cannot be retrieved via HTTP.
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Value("${app.upload-dir:./uploads}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Resolve to absolute path and expose via /uploads/**
        String absolutePath = Paths.get(uploadDir).toAbsolutePath().normalize().toUri().toString();
        // Ensure trailing slash
        if (!absolutePath.endsWith("/")) {
            absolutePath = absolutePath + "/";
        }

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(absolutePath)
                .setCachePeriod(3600); // 1-hour browser cache
    }
}
