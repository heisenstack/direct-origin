package ma.coopmarket.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OrderStatusUpdate {

    @NotBlank(message = "Status is required")
    private String status; // SHIPPED or DELIVERED
}
