package ma.coopmarket.domain.user;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import ma.coopmarket.domain.cooperative.Cooperative;
import ma.coopmarket.domain.cooperative.CooperativeRepository;
import ma.coopmarket.dto.*;
import ma.coopmarket.security.JwtUtil;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final CooperativeRepository cooperativeRepository;
    private final Logger log = LoggerFactory.getLogger(this.getClass());

    /**
     * Register a new user. Validates uniqueness and encodes password.
     */
    @Transactional
    public LoginResponse registerBuyer(RegisterRequestBuyer request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalStateException("Email already registered: " + request.getEmail());
        }

        UserRole role;
        try {
            role = UserRole.valueOf(request.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid role: " + request.getRole() + ". Must be BUYER.");
        }

        if (role == UserRole.ADMIN) {
            throw new IllegalArgumentException("Cannot register as ADMIN");
        }

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .build();

        User savedUser = userRepository.save(user);
        String token = jwtUtil.generateToken(savedUser.getEmail(), savedUser.getRole().name());

        return LoginResponse.builder()
                .token(token)
                .user(DtoMapper.toUserDto(savedUser))
                .build();
    }

    @Transactional
    public LoginResponse registerCoop(RegisterRequestCoop request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalStateException("Email already registered: " + request.getEmail());
        }

        UserRole role;
        try {
            role = UserRole.valueOf(request.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid role: " + request.getRole() + ". Must be COOP.");
        }

        if (role == UserRole.ADMIN) {
            throw new IllegalArgumentException("Cannot register as ADMIN");
        }

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .build();

        Cooperative coop = Cooperative.builder()
                .user(user)
                .name(request.getName())
                .region(request.getRegion())
                .description(request.getDescription())
                .membersNumber(request.getMembersNumber())
                .category(request.getCategory())
                .phone(request.getPhone())
                .coopScore(0)
                .verified(false)
                .build();

        user = userRepository.save(user);
        cooperativeRepository.save(coop);
        log.info("Saved user: {}", user.getFullName());
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

        return LoginResponse.builder()
                .token(token)
                .user(DtoMapper.toUserDto(user))
                .build();
    }

    /**
     * Authenticate user by email and password. Returns JWT token + user profile.
     */
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

        return LoginResponse.builder()
                .token(token)
                .user(DtoMapper.toUserDto(user))
                .build();
    }

    /**
     * Get the current authenticated user by email.
     */
    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        return DtoMapper.toUserDto(user);
    }

    /**
     * Find user entity by email — used internally by other services.
     */
    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + email));
    }
}
