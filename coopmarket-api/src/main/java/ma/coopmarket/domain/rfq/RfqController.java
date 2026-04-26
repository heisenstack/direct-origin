package ma.coopmarket.domain.rfq;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.coopmarket.dto.RfqDto;
import ma.coopmarket.dto.RfqRequest;
import ma.coopmarket.shared.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * RFQ controller — submit, inbox, accept, decline.
 */
@RestController
@RequestMapping("/api/rfqs")
@RequiredArgsConstructor
public class RfqController {

    private final RfqService rfqService;

    /**
     * Buyer submits an RFQ for a product.
     */
    @PostMapping
    @PreAuthorize("hasRole('BUYER')")
    public ResponseEntity<ApiResponse<RfqDto>> submit(
            Authentication auth,
            @Valid @RequestBody RfqRequest request) {
        RfqDto rfq = rfqService.submit(auth.getName(), request);
        return ResponseEntity.ok(ApiResponse.ok("RFQ submitted", rfq));
    }

    /**
     * Buyer: list all RFQs submitted by the logged-in buyer.
     */
    @GetMapping("/mine")
    @PreAuthorize("hasRole('BUYER')")
    public ResponseEntity<ApiResponse<List<RfqDto>>> getMine(Authentication auth) {
        List<RfqDto> rfqs = rfqService.getMyRfqs(auth.getName());
        return ResponseEntity.ok(ApiResponse.ok(rfqs));
    }

    /**
     * Coop: list all RFQs received for the logged-in cooperative's products.
     */
    @GetMapping("/inbox")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<List<RfqDto>>> getInbox(Authentication auth) {
        List<RfqDto> rfqs = rfqService.getInbox(auth.getName());
        return ResponseEntity.ok(ApiResponse.ok(rfqs));
    }

    /**
     * Coop accepts an RFQ. Automatically creates an Order.
     */
    @PutMapping("/{id}/accept")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<RfqDto>> accept(@PathVariable Long id, Authentication auth) {
        RfqDto rfq = rfqService.accept(id, auth.getName());
        return ResponseEntity.ok(ApiResponse.ok("RFQ accepted, order created", rfq));
    }

    /**
     * Coop declines an RFQ.
     */
    @PutMapping("/{id}/decline")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<RfqDto>> decline(@PathVariable Long id, Authentication auth) {
        RfqDto rfq = rfqService.decline(id, auth.getName());
        return ResponseEntity.ok(ApiResponse.ok("RFQ declined", rfq));
    }
}
