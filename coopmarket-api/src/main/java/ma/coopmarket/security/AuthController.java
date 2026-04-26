package ma.coopmarket.security;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.coopmarket.domain.user.UserService;
import ma.coopmarket.dto.LoginRequest;
import ma.coopmarket.dto.LoginResponse;
import ma.coopmarket.dto.RegisterRequestBuyer;
import ma.coopmarket.dto.RegisterRequestCoop;
import ma.coopmarket.dto.UserDto;
import ma.coopmarket.shared.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/**
 * Authentication controller — register, login, get current user.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    @PostMapping("/register/buyer")
    public ResponseEntity<ApiResponse<LoginResponse>> register(@Valid @RequestBody RegisterRequestBuyer request) {
        LoginResponse response = userService.registerBuyer(request);
        return ResponseEntity.ok(ApiResponse.ok("Registration successful", response));
    }

    @PostMapping("/register/coop")
    public ResponseEntity<ApiResponse<LoginResponse>> register(@Valid @RequestBody RegisterRequestCoop request) {
        LoginResponse response = userService.registerCoop(request);
        return ResponseEntity.ok(ApiResponse.ok("Registration successful", response));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse response = userService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserDto>> me(Authentication authentication) {
        UserDto user = userService.getCurrentUser(authentication.getName());
        return ResponseEntity.ok(ApiResponse.ok(user));
    }
}
