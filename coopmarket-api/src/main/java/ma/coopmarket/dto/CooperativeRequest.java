package ma.coopmarket.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.List;

@Data
public class CooperativeRequest {

    @NotBlank(message = "Cooperative name is required")
    private String name;

    private String region;
    private String productCategory;
    private String description;
    private List<String> certifications;
}
