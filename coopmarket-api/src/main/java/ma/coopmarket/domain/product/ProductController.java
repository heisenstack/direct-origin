package ma.coopmarket.domain.product;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.coopmarket.dto.ProductDto;
import ma.coopmarket.dto.ProductRequest;
import ma.coopmarket.shared.ApiResponse;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Product controller — CRUD with search, filters, pagination, image upload.
 */
@Slf4j
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final ObjectMapper objectMapper;

    /**
     * Browse all active products. Public endpoint.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Product>>> getAll() {
        List<Product> products = productService.getAll();
        return ResponseEntity.ok(ApiResponse.ok(products));
    }

    /**
     * Get full product detail by ID. Public endpoint.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> getById(@PathVariable Long id) {
        ProductDto product = productService.getById(id);
        return ResponseEntity.ok(ApiResponse.ok(product));
    }

    /**
     * List all products belonging to the logged-in cooperative.
     */
    @GetMapping("/mine")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getMine(Authentication auth) {
        List<ProductDto> products = productService.getMine(auth.getName());
        return ResponseEntity.ok(ApiResponse.ok(products));
    }

    /**
     * Create a product. Supports multipart/form-data:
     * - "data" : JSON string containing ProductRequest fields (form-data Text part)
     * - "image" : optional image file (form-data File part)
     *
     * In Postman: Body → form-data
     * Key=data Type=Text Value={...json...}
     * Key=image Type=File Value=<choose file>
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<ProductDto>> create(
            Authentication auth,
            @RequestParam("data") String dataJson,
            @RequestParam(value = "image", required = false) MultipartFile image) throws Exception {

        log.info("Create product request received. data={}", dataJson);
        log.info("Image present: {}, size: {}",
                image != null && !image.isEmpty(),
                image != null ? image.getSize() : 0);

        ProductRequest request = objectMapper.readValue(dataJson, ProductRequest.class);
        ProductDto product = productService.create(auth.getName(), request, image);
        return ResponseEntity.ok(ApiResponse.ok("Product created", product));
    }

    /**
     * Update product info. COOP user, own products only.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<ProductDto>> update(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody ProductRequest request) {
        ProductDto product = productService.update(id, auth.getName(), request);
        return ResponseEntity.ok(ApiResponse.ok("Product updated", product));
    }

    /**
     * Deactivate a product (soft-delete). COOP user, own products only.
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id, Authentication auth) {
        productService.deactivate(id, auth.getName());
        return ResponseEntity.ok(ApiResponse.ok("Product deactivated", null));
    }
}
