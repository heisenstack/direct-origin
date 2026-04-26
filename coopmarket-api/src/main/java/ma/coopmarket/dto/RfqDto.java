package ma.coopmarket.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class RfqDto {
    private Long id;
    private Integer quantity;
    private LocalDate deliveryDate;
    private String message;
    private BigDecimal aiSuggestedPrice;
    private String status;
    private ProductDto product;
    private UserDto buyer;
    private LocalDateTime createdAt;
}
