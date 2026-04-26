package ma.coopmarket.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class OrderDto {
    private Long id;
    private BigDecimal totalPrice;
    private String status;
    private RfqDto rfq;
    private CooperativeDto cooperative;
    private UserDto buyer;
    private LocalDateTime createdAt;
}
