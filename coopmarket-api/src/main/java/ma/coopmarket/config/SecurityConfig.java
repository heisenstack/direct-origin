package ma.coopmarket.config;

import lombok.RequiredArgsConstructor;
import ma.coopmarket.security.JwtFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Spring Security configuration — JWT filter chain, CORS, public routes, role-based access.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtFilter jwtFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public routes
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/products/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/cooperatives/**").permitAll()
                .requestMatchers("/uploads/**").permitAll()
                // Swagger / OpenAPI
                .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()
                // Role-restricted routes
                .requestMatchers("/api/cooperatives/me").hasRole("COOP")
                .requestMatchers(HttpMethod.POST, "/api/cooperatives").hasRole("COOP")
                .requestMatchers(HttpMethod.PUT, "/api/cooperatives/*/verify").hasRole("ADMIN")
                .requestMatchers("/api/products/mine").hasRole("COOP")
                .requestMatchers(HttpMethod.POST, "/api/products").hasRole("COOP")
                .requestMatchers(HttpMethod.PUT, "/api/products/**").hasRole("COOP")
                .requestMatchers(HttpMethod.DELETE, "/api/products/**").hasRole("COOP")
                .requestMatchers(HttpMethod.POST, "/api/rfqs").hasRole("BUYER")
                .requestMatchers("/api/rfqs/mine").hasRole("BUYER")
                .requestMatchers("/api/rfqs/inbox").hasRole("COOP")
                .requestMatchers(HttpMethod.PUT, "/api/rfqs/*/accept").hasRole("COOP")
                .requestMatchers(HttpMethod.PUT, "/api/rfqs/*/decline").hasRole("COOP")
                .requestMatchers("/api/orders/mine").hasRole("BUYER")
                .requestMatchers("/api/orders/coop").hasRole("COOP")
                .requestMatchers("/api/orders/monthly-revenue").hasRole("COOP")
                .requestMatchers("/api/orders/admin").hasRole("ADMIN")
                .requestMatchers("/api/ai/**").authenticated()
                // Everything else requires authentication
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:4200", "http://localhost:3000"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
