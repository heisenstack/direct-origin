package ma.coopmarket.domain.order;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import ma.coopmarket.domain.cooperative.Cooperative;
import ma.coopmarket.domain.cooperative.CooperativeService;
import ma.coopmarket.domain.user.User;
import ma.coopmarket.domain.user.UserService;
import ma.coopmarket.dto.DtoMapper;
import ma.coopmarket.dto.OrderDto;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserService userService;
    private final CooperativeService cooperativeService;

    /**
     * Buyer: list all orders placed by the logged-in buyer.
     */
    public List<OrderDto> getMyOrders(String buyerEmail) {
        User buyer = userService.findByEmail(buyerEmail);
        return orderRepository.findByBuyerIdOrderByCreatedAtDesc(buyer.getId())
                .stream()
                .map(DtoMapper::toOrderDto)
                .collect(Collectors.toList());
    }

    /**
     * Coop: list all orders received by the logged-in cooperative.
     */
    public List<OrderDto> getCoopOrders(String coopEmail) {
        Cooperative coop = cooperativeService.getCooperativeEntityByEmail(coopEmail);
        return orderRepository.findByCooperativeIdOrderByCreatedAtDesc(coop.getId())
                .stream()
                .map(DtoMapper::toOrderDto)
                .collect(Collectors.toList());
    }

    /**
     * Admin: list all orders across the platform.
     */
    public List<OrderDto> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(DtoMapper::toOrderDto)
                .collect(Collectors.toList());
    }

    /**
     * Coop updates order status (SHIPPED or DELIVERED). Validates ownership.
     */
    @Transactional
    public OrderDto updateStatus(Long orderId, String coopEmail, String newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found: " + orderId));

        Cooperative coop = cooperativeService.getCooperativeEntityByEmail(coopEmail);
        if (!order.getCooperative().getId().equals(coop.getId())) {
            throw new AccessDeniedException("This order does not belong to your cooperative");
        }

        OrderStatus status;
        try {
            status = OrderStatus.valueOf(newStatus.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid status: " + newStatus + ". Must be SHIPPED or DELIVERED.");
        }

        // Validate status transition
        if (order.getStatus() == OrderStatus.DELIVERED) {
            throw new IllegalStateException("Order is already delivered, cannot change status");
        }
        if (order.getStatus() == OrderStatus.SHIPPED && status == OrderStatus.CONFIRMED) {
            throw new IllegalStateException("Cannot revert shipped order to confirmed");
        }

        order.setStatus(status);
        order = orderRepository.save(order);
        return DtoMapper.toOrderDto(order);
    }

    /**
     * Get monthly revenue data for Chart.js (last 6 months).
     */
    public Map<String, Object> getMonthlyRevenue(String coopEmail) {
        Cooperative coop = cooperativeService.getCooperativeEntityByEmail(coopEmail);
        List<Object[]> rawData = orderRepository.getMonthlyRevenue(coop.getId());

        List<String> labels = new ArrayList<>();
        List<BigDecimal> values = new ArrayList<>();

        for (Object[] row : rawData) {
            labels.add((String) row[0]);
            values.add((BigDecimal) row[2]);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("labels", labels);
        result.put("values", values);
        return result;
    }
}
