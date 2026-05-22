package ma.coopmarket.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class ProductDto {
    private Long id;
    private String name;
    private String category;
    private String description;
    private BigDecimal pricePerUnit;
    private String unit;
    private Integer stockQty;
    private String imageUrl;
    private String aiSheetFr;
    private String aiSheetEn;
    private String aiSheetEs;
    private String aiSheetDe;
    private String aiSheetAr;
    private Boolean active;
    private CooperativeDto cooperative;
}
