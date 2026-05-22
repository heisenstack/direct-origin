package ma.coopmarket.domain.product;

import jakarta.persistence.*;
import lombok.*;
import ma.coopmarket.domain.cooperative.Cooperative;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne()
    @JoinColumn(name = "cooperative_id")
    private Cooperative cooperative;

    @Column(nullable = false)
    private String name;

    @Column(length = 50)
    private String category;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "price_per_unit", precision = 10, scale = 2)
    private BigDecimal pricePerUnit;

    @Column(length = 20)
    private String unit;

    @Column(name = "stock_qty")
    @Builder.Default
    private Integer stockQty = 0;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "ai_sheet_fr", columnDefinition = "TEXT")
    private String aiSheetFr;

    @Column(name = "ai_sheet_en", columnDefinition = "TEXT")
    private String aiSheetEn;

    @Column(name = "ai_sheet_es", columnDefinition = "TEXT")
    private String aiSheetEs;

    @Column(name = "ai_sheet_de", columnDefinition = "TEXT")
    private String aiSheetDe;

    @Column(name = "ai_sheet_ar", columnDefinition = "TEXT")
    private String aiSheetAr;

    @Builder.Default
    private Boolean active = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
