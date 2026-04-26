package ma.coopmarket.ai;

import lombok.RequiredArgsConstructor;
import ma.coopmarket.dto.ProductDto;
import ma.coopmarket.shared.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * AI controller — product sheet generation, demand forecast, price suggestion, CoopScore.
 */
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;
    private final ForecastService forecastService;

    /**
     * Generate AI product sheets (French + English) for a product.
     * Caches result in DB after first call.
     */
    @PostMapping("/generate-sheet/{productId}")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<ProductDto>> generateSheet(@PathVariable Long productId) {
        ProductDto product = aiService.generateProductSheet(productId);
        return ResponseEntity.ok(ApiResponse.ok("Product sheet generated", product));
    }

    /**
     * 9-month demand forecast: 6 past months (actual) + 3 future (AI projected).
     */
    @GetMapping("/forecast/{coopId}")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getForecast(@PathVariable Long coopId) {
        Map<String, Object> forecast = forecastService.getForecast(coopId);
        return ResponseEntity.ok(ApiResponse.ok(forecast));
    }

    /**
     * AI-suggested price range for a given product and quantity.
     */
    @GetMapping("/price-suggestion/{productId}")
    @PreAuthorize("hasAnyRole('COOP', 'BUYER')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPriceSuggestion(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "1") int qty) {
        Map<String, Object> suggestion = aiService.getPriceSuggestion(productId, qty);
        return ResponseEntity.ok(ApiResponse.ok(suggestion));
    }

    /**
     * Compute CoopScore (0–100) based on platform activity.
     */
    @GetMapping("/coop-score/{coopId}")
    @PreAuthorize("hasAnyRole('COOP', 'ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCoopScore(@PathVariable Long coopId) {
        Map<String, Object> score = forecastService.computeCoopScore(coopId);
        return ResponseEntity.ok(ApiResponse.ok(score));
    }
}
