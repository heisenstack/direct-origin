package ma.coopmarket.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequestCoop {
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @NotBlank(message = "Full name is required")
    private String fullName;

    private String phone;

    @NotBlank(message = "Role is required")
    private String role; 

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Region is required")
    private String region;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Number of members is required")
    @Min(value = 1, message = "The cooperative must have at least 1 member")
    private Long membersNumber;

    @NotBlank(message = "Category is required")
    private String category;
}
