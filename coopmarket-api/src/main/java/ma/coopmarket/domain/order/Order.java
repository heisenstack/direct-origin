package ma.coopmarket.domain.order;

import jakarta.persistence.*;
import lombok.*;
import ma.coopmarket.domain.cooperative.Cooperative;
import ma.coopmarket.domain.rfq.Rfq;
import ma.coopmarket.domain.user.User;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne()
    @JoinColumn(name = "rfq_id", unique = true)
    private Rfq rfq;

    @ManyToOne()
    @JoinColumn(name = "cooperative_id")
    private Cooperative cooperative;

    @ManyToOne()
    @JoinColumn(name = "buyer_id")
    private User buyer;

    @Column(name = "total_price", precision = 10, scale = 2)
    private BigDecimal totalPrice;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    @Builder.Default
    private OrderStatus status = OrderStatus.CONFIRMED;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
