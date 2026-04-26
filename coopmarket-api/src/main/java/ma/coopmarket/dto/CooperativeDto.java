package ma.coopmarket.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class CooperativeDto {
    private Long id;
    private String name;
    private String region;
    private String productCategory;
    private String description;
    private List<String> certifications;
    private String logoUrl;
    private Integer coopScore;
    private Boolean verified;
    private Long membersNumber;
    private String category;
    private String email;
    private String phone;
}
