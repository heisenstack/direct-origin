package ma.coopmarket.domain.cooperative;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.coopmarket.dto.CooperativeDto;
import ma.coopmarket.dto.CooperativeRequest;
import ma.coopmarket.shared.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Cooperative controller — CRUD, verification, logo upload.
 */
@RestController
@RequestMapping("/api/cooperatives")
@RequiredArgsConstructor
public class CooperativeController {

    private final CooperativeService cooperativeService;

    /**
     * List all verified cooperatives. Public endpoint.
     * Query params: ?region=Souss&category=ARGAN
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<CooperativeDto>>> getAll(
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String category) {
        List<CooperativeDto> cooperatives = cooperativeService.getAllVerified(region, category);
        return ResponseEntity.ok(ApiResponse.ok(cooperatives));
    }

    /**
     * Get full cooperative profile by ID. Public endpoint.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CooperativeDto>> getById(@PathVariable Long id) {
        CooperativeDto coop = cooperativeService.getById(id);
        return ResponseEntity.ok(ApiResponse.ok(coop));
    }

    /**
     * Get the cooperative profile of the logged-in COOP user.
     */
    @GetMapping("/me")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<CooperativeDto>> getMyCooperative(Authentication auth) {
        CooperativeDto coop = cooperativeService.getMyCooperative(auth.getName());
        return ResponseEntity.ok(ApiResponse.ok(coop));
    }

    /**
     * Create cooperative profile for the logged-in COOP user.
     */
    @PostMapping
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<CooperativeDto>> create(
            Authentication auth,
            @Valid @RequestBody CooperativeRequest request) {
        CooperativeDto coop = cooperativeService.create(auth.getName(), request);
        return ResponseEntity.ok(ApiResponse.ok("Cooperative created", coop));
    }

    /**
     * Update cooperative info — only the owning COOP user.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<CooperativeDto>> update(
            @PathVariable Long id,
            Authentication auth,
            @Valid @RequestBody CooperativeRequest request) {
        CooperativeDto coop = cooperativeService.update(id, auth.getName(), request);
        return ResponseEntity.ok(ApiResponse.ok("Cooperative updated", coop));
    }

    /**
     * Admin verifies a cooperative.
     */
    @PutMapping("/{id}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CooperativeDto>> verify(@PathVariable Long id) {
        CooperativeDto coop = cooperativeService.verify(id);
        return ResponseEntity.ok(ApiResponse.ok("Cooperative verified", coop));
    }

    /**
     * Upload cooperative logo. COOP user, own cooperative only.
     */
    @PostMapping("/{id}/logo")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<CooperativeDto>> uploadLogo(
            @PathVariable Long id,
            Authentication auth,
            @RequestParam("file") MultipartFile file) {
        CooperativeDto coop = cooperativeService.uploadLogo(id, auth.getName(), file);
        return ResponseEntity.ok(ApiResponse.ok("Logo uploaded", coop));
    }
}
