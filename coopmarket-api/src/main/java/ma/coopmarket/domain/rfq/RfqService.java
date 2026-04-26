package ma.coopmarket.domain.rfq;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import ma.coopmarket.domain.cooperative.Cooperative;
import ma.coopmarket.domain.cooperative.CooperativeService;
import ma.coopmarket.domain.order.Order;
import ma.coopmarket.domain.order.OrderRepository;
import ma.coopmarket.domain.order.OrderStatus;
import ma.coopmarket.domain.product.Product;
import ma.coopmarket.domain.product.ProductService;
import ma.coopmarket.domain.user.User;
import ma.coopmarket.domain.user.UserService;
import ma.coopmarket.dto.DtoMapper;
import ma.coopmarket.dto.RfqDto;
import ma.coopmarket.dto.RfqRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RfqService {

    private final RfqRepository rfqRepository;
    private final OrderRepository orderRepository;
    private final UserService userService;
    private final ProductService productService;
    private final CooperativeService cooperativeService;

    /**
     * Buyer submits an RFQ for a product.
     * Calculates a simple AI-suggested price (market price × volume discount).
     */
    @Transactional
    public RfqDto submit(String buyerEmail, RfqRequest request) {
        User buyer = userService.findByEmail(buyerEmail);
        Product product = productService.getEntityById(request.getProductId());

        // Simple AI suggested price: volume discount for larger orders
        BigDecimal suggestedPrice = calculateSuggestedPrice(product.getPricePerUnit(), request.getQuantity());

        Rfq rfq = Rfq.builder()
                .buyer(buyer)
                .product(product)
                .quantity(request.getQuantity())
                .deliveryDate(request.getDeliveryDate())
                .message(request.getMessage())
                .aiSuggestedPrice(suggestedPrice)
                .status(RfqStatus.PENDING)
                .build();

        rfq = rfqRepository.save(rfq);
        return DtoMapper.toRfqDto(rfq);
    }

    /**
     * Buyer: list all RFQs submitted by the logged-in buyer.
     */
    public List<RfqDto> getMyRfqs(String buyerEmail) {
        User buyer = userService.findByEmail(buyerEmail);
        return rfqRepository.findByBuyerIdOrderByCreatedAtDesc(buyer.getId())
                .stream()
                .map(DtoMapper::toRfqDto)
                .collect(Collectors.toList());
    }

    /**
     * Coop: list all RFQs received for the logged-in cooperative's products.
     */
    public List<RfqDto> getInbox(String coopEmail) {
        Cooperative coop = cooperativeService.getCooperativeEntityByEmail(coopEmail);
        return rfqRepository.findByCooperativeId(coop.getId())
                .stream()
                .map(DtoMapper::toRfqDto)
                .collect(Collectors.toList());
    }

    /**
     * Coop accepts an RFQ:
     * - RFQ status → ORDERED
     * - Auto-creates an Order with totalPrice = quantity × pricePerUnit, status CONFIRMED
     */
    @Transactional
    public RfqDto accept(Long rfqId, String coopEmail) {
        Rfq rfq = getRfqAndValidateOwnership(rfqId, coopEmail);

        if (rfq.getStatus() != RfqStatus.PENDING) {
            throw new IllegalStateException("RFQ is no longer pending, current status: " + rfq.getStatus());
        }

        rfq.setStatus(RfqStatus.ORDERED);
        rfq = rfqRepository.save(rfq);

        // Auto-create Order
        Product product = rfq.getProduct();
        BigDecimal totalPrice = product.getPricePerUnit().multiply(BigDecimal.valueOf(rfq.getQuantity()));

        Order order = Order.builder()
                .rfq(rfq)
                .cooperative(product.getCooperative())
                .buyer(rfq.getBuyer())
                .totalPrice(totalPrice)
                .status(OrderStatus.CONFIRMED)
                .build();

        orderRepository.save(order);

        return DtoMapper.toRfqDto(rfq);
    }

    /**
     * Coop declines an RFQ. RFQ status → DECLINED.
     */
    @Transactional
    public RfqDto decline(Long rfqId, String coopEmail) {
        Rfq rfq = getRfqAndValidateOwnership(rfqId, coopEmail);

        if (rfq.getStatus() != RfqStatus.PENDING) {
            throw new IllegalStateException("RFQ is no longer pending, current status: " + rfq.getStatus());
        }

        rfq.setStatus(RfqStatus.DECLINED);
        rfq = rfqRepository.save(rfq);
        return DtoMapper.toRfqDto(rfq);
    }

    /**
     * Validate that the RFQ belongs to the cooperative of the logged-in COOP user.
     */
    private Rfq getRfqAndValidateOwnership(Long rfqId, String coopEmail) {
        Rfq rfq = rfqRepository.findById(rfqId)
                .orElseThrow(() -> new EntityNotFoundException("RFQ not found: " + rfqId));

        Cooperative coop = cooperativeService.getCooperativeEntityByEmail(coopEmail);
        if (!rfq.getProduct().getCooperative().getId().equals(coop.getId())) {
            throw new AccessDeniedException("This RFQ does not belong to your cooperative");
        }

        return rfq;
    }

    /**
     * Calculate a simple suggested price based on volume:
     * - 100+ units: 5% discount
     * - 500+ units: 10% discount
     * - 1000+ units: 15% discount
     */
    private BigDecimal calculateSuggestedPrice(BigDecimal basePrice, int quantity) {
        double discount = 0.0;
        if (quantity >= 1000) discount = 0.15;
        else if (quantity >= 500) discount = 0.10;
        else if (quantity >= 100) discount = 0.05;

        return basePrice.multiply(BigDecimal.valueOf(1 - discount))
                .setScale(2, java.math.RoundingMode.HALF_UP);
    }
}
