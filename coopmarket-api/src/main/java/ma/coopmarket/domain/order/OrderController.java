package ma.coopmarket.domain.order;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.coopmarket.dto.OrderDto;
import ma.coopmarket.dto.OrderStatusUpdate;
import ma.coopmarket.shared.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Order controller — buyer/coop/admin listing, status updates, monthly revenue.
 */
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    /**
     * Buyer: list all orders placed by the logged-in buyer.
     */
    @GetMapping("/mine")
    @PreAuthorize("hasRole('BUYER')")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getMine(Authentication auth) {
        List<OrderDto> orders = orderService.getMyOrders(auth.getName());
        return ResponseEntity.ok(ApiResponse.ok(orders));
    }

    /**
     * Coop: list all orders received by the logged-in cooperative.
     */
    @GetMapping("/coop")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getCoopOrders(Authentication auth) {
        List<OrderDto> orders = orderService.getCoopOrders(auth.getName());
        return ResponseEntity.ok(ApiResponse.ok(orders));
    }

    /**
     * Admin: list all orders across the platform.
     */
    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getAllOrders() {
        List<OrderDto> orders = orderService.getAllOrders();
        return ResponseEntity.ok(ApiResponse.ok(orders));
    }

    /**
     * Coop updates order status (SHIPPED or DELIVERED).
     */
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<OrderDto>> updateStatus(
            @PathVariable Long id,
            Authentication auth,
            @Valid @RequestBody OrderStatusUpdate request) {
        OrderDto order = orderService.updateStatus(id, auth.getName(), request.getStatus());
        return ResponseEntity.ok(ApiResponse.ok("Order status updated", order));
    }

    /**
     * Coop: monthly revenue totals for the last 6 months (for Chart.js).
     */
    @GetMapping("/monthly-revenue")
    @PreAuthorize("hasRole('COOP')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMonthlyRevenue(Authentication auth) {
        Map<String, Object> revenue = orderService.getMonthlyRevenue(auth.getName());
        return ResponseEntity.ok(ApiResponse.ok(revenue));
    }
}
