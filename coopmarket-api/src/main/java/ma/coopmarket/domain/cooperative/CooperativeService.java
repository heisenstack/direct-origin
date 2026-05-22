package ma.coopmarket.domain.cooperative;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import ma.coopmarket.domain.user.User;
import ma.coopmarket.domain.user.UserRole;
import ma.coopmarket.domain.user.UserService;
import ma.coopmarket.dto.CooperativeDto;
import ma.coopmarket.dto.CooperativeRequest;
import ma.coopmarket.dto.DtoMapper;
import ma.coopmarket.shared.FileStorageService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CooperativeService {

    private final CooperativeRepository cooperativeRepository;
    private final UserService userService;
    private final FileStorageService fileStorageService;

    /**
     * List all verified cooperatives with optional region/category filters.
     */
    public List<CooperativeDto> getAllVerified(String region, String category) {
        return cooperativeRepository.findAllVerifiedWithFilters(region, category)
                .stream()
                .map(DtoMapper::toCooperativeDto)
                .collect(Collectors.toList());
    }

    /**
     * Get a single cooperative by ID, including product list.
     */
    public CooperativeDto getById(Long id) {
        Cooperative coop = cooperativeRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Cooperative not found: " + id));
        return DtoMapper.toCooperativeDto(coop);
    }

    /**
     * Get the cooperative profile of the logged-in COOP user.
     */
    public CooperativeDto getMyCooperative(String email) {
        User user = userService.findByEmail(email);
        Cooperative coop = cooperativeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new EntityNotFoundException("No cooperative profile found for this user. Create one first."));
        return DtoMapper.toCooperativeDto(coop);
    }

    /**
     * Get the cooperative entity for the logged-in user — used internally.
     */
    public Cooperative getCooperativeEntityByEmail(String email) {
        User user = userService.findByEmail(email);
        return cooperativeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new EntityNotFoundException("No cooperative profile found. Create one first."));
    }

    /**
     * Create a cooperative profile for the logged-in COOP user.
     */
    @Transactional
    public CooperativeDto create(String email, CooperativeRequest request) {
        User user = userService.findByEmail(email);
        // if (user == null) {
        //     user = userService.register(email, request.getPassword(), request.getFullName(), request.getPhone(), UserRole.COOP);
        // }
        if (user.getRole() != UserRole.COOP) {
            throw new AccessDeniedException("Only COOP users can create a cooperative profile");
        }

        if (cooperativeRepository.findByUserId(user.getId()).isPresent()) {
            throw new IllegalStateException("User already has a cooperative profile");
        }

        Cooperative coop = Cooperative.builder()
                .user(user)
                .name(request.getName())
                .region(request.getRegion())
                .productCategory(request.getProductCategory())
                .description(request.getDescription())
                .build();
        coop.setCertificationsList(request.getCertifications());

        coop = cooperativeRepository.save(coop);
        
        return DtoMapper.toCooperativeDto(coop);
    }

    /**
     * Update cooperative info — only the owning COOP user can update.
     */
    @Transactional
    public CooperativeDto update(Long coopId, String email, CooperativeRequest request) {
        Cooperative coop = cooperativeRepository.findById(coopId)
                .orElseThrow(() -> new EntityNotFoundException("Cooperative not found: " + coopId));

        User user = userService.findByEmail(email);
        if (!coop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You can only update your own cooperative");
        }

        coop.setName(request.getName());
        coop.setRegion(request.getRegion());
        coop.setProductCategory(request.getProductCategory());
        coop.setDescription(request.getDescription());
        coop.setCertificationsList(request.getCertifications());

        coop = cooperativeRepository.save(coop);
        return DtoMapper.toCooperativeDto(coop);
    }

    /**
     * Admin marks a cooperative as verified.
     */
    @Transactional
    public CooperativeDto verify(Long coopId) {
        Cooperative coop = cooperativeRepository.findById(coopId)
                .orElseThrow(() -> new EntityNotFoundException("Cooperative not found: " + coopId));
        coop.setVerified(true);
        coop = cooperativeRepository.save(coop);
        return DtoMapper.toCooperativeDto(coop);
    }

    /**
     * Upload cooperative logo.
     */
    @Transactional
    public CooperativeDto uploadLogo(Long coopId, String email, MultipartFile file) {
        Cooperative coop = cooperativeRepository.findById(coopId)
                .orElseThrow(() -> new EntityNotFoundException("Cooperative not found: " + coopId));

        User user = userService.findByEmail(email);
        if (!coop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You can only upload a logo for your own cooperative");
        }

        String logoUrl = fileStorageService.storeFile(file, "coops/" + coopId, "logo");
        coop.setLogoUrl(logoUrl);
        coop = cooperativeRepository.save(coop);
        return DtoMapper.toCooperativeDto(coop);
    }
}
