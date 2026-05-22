package ma.coopmarket;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.security.crypto.password.PasswordEncoder;

import lombok.RequiredArgsConstructor;
import ma.coopmarket.domain.user.User;
import ma.coopmarket.domain.user.UserRepository;
import ma.coopmarket.domain.user.UserRole;

@SpringBootApplication
@RequiredArgsConstructor
public class CoopMarketApplication {

    public static void main(String[] args) {
        SpringApplication.run(CoopMarketApplication.class, args);
    }

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @EventListener(ApplicationReadyEvent.class)
    public void init() {
        User admin = userRepository.findByEmail("admin@gmail.com").orElse(null);
        if (admin == null) {
            admin = new User();
            admin.setEmail("admin@gmail.com");
            admin.setPasswordHash(passwordEncoder.encode("Admin123"));
            admin.setRole(UserRole.ADMIN);
            admin.setFullName("Admin");
            admin.setPhone("0000000000");
            userRepository.save(admin);
        }
    }

}
