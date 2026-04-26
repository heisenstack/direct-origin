package ma.coopmarket.domain.cooperative;

import jakarta.persistence.*;
import lombok.*;
import ma.coopmarket.domain.user.User;
import ma.coopmarket.domain.product.Product;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Entity
@Table(name = "cooperatives")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Cooperative {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne()
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    @Column(nullable = false)
    private String name;

    @Column(length = 100)
    private String region;

    @Column(name = "product_category", length = 50)
    private String productCategory;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String certifications; // comma-separated

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @Column(name = "coop_score")
    @Builder.Default
    private Integer coopScore = 0;

    @Builder.Default
    private Boolean verified = false;

    @Column(name = "members_number")
    private Long membersNumber;

    @Column(name = "category")
    private String category;

    @Column(name = "phone")
    private String phone;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "cooperative", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Product> products = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    /**
     * Get certifications as a List.
     */
    public List<String> getCertificationsList() {
        if (certifications == null || certifications.isBlank()) {
            return List.of();
        }
        return Arrays.asList(certifications.split(","));
    }

    /**
     * Set certifications from a List.
     */
    public void setCertificationsList(List<String> certs) {
        if (certs == null || certs.isEmpty()) {
            this.certifications = null;
        } else {
            this.certifications = String.join(",", certs);
        }
    }
}
