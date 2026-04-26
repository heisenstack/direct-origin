package ma.coopmarket.domain.product;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.coopmarket.domain.cooperative.Cooperative;
import ma.coopmarket.domain.cooperative.CooperativeService;
import ma.coopmarket.dto.DtoMapper;
import ma.coopmarket.dto.ProductDto;
import ma.coopmarket.dto.ProductRequest;
import ma.coopmarket.shared.FileStorageService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CooperativeService cooperativeService;
    private final FileStorageService fileStorageService;

    /**
     * Browse all active products.
     */
    public List<Product> getAll() {
        return productRepository.findAllProducts();
    }

    /**
     * Get full product detail by ID.
     */
    public ProductDto getById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Product not found: " + id));
        return DtoMapper.toProductDto(product);
    }

    /**
     * Get product entity by ID — used internally.
     */
    public Product getEntityById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Product not found: " + id));
    }

    /**
     * List all products belonging to the logged-in cooperative.
     */
    public List<ProductDto> getMine(String email) {
        Cooperative coop = cooperativeService.getCooperativeEntityByEmail(email);
        return productRepository.findByCooperativeId(coop.getId())
                .stream()
                .map(DtoMapper::toProductDto)
                .collect(Collectors.toList());
    }

    /**
     * Create a product for the logged-in cooperative. Supports optional image
     * upload.
     */
    @Transactional
    public ProductDto create(String email, ProductRequest request, MultipartFile image) {
        Cooperative coop = cooperativeService.getCooperativeEntityByEmail(email);

        Product product = Product.builder()
                .cooperative(coop)
                .name(request.getName())
                .category(request.getCategory())
                .description(request.getDescription())
                .pricePerUnit(request.getPricePerUnit())
                .unit(request.getUnit())
                .stockQty(request.getStockQty())
                .build();

        product = productRepository.save(product);

        if (image != null && !image.isEmpty()) {
            log.info("Storing image for product id={}, originalName={}, size={}",
                    product.getId(), image.getOriginalFilename(), image.getSize());
            String imageUrl = fileStorageService.storeFile(image, "products/" + product.getId(), "image");
            product.setImageUrl(imageUrl);
            product = productRepository.save(product);
            log.info("Image stored at: {}", imageUrl);
        } else {
            log.info("No image provided for product id={} — skipping image storage", product.getId());
        }

        return DtoMapper.toProductDto(product);
    }

    /**
     * Update product info — only the owning cooperative can update.
     */
    @Transactional
    public ProductDto update(Long productId, String email, ProductRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new EntityNotFoundException("Product not found: " + productId));

        Cooperative coop = cooperativeService.getCooperativeEntityByEmail(email);
        if (!product.getCooperative().getId().equals(coop.getId())) {
            throw new AccessDeniedException("You can only update your own products");
        }

        if (request.getName() != null)
            product.setName(request.getName());
        if (request.getCategory() != null)
            product.setCategory(request.getCategory());
        if (request.getDescription() != null)
            product.setDescription(request.getDescription());
        if (request.getPricePerUnit() != null)
            product.setPricePerUnit(request.getPricePerUnit());
        if (request.getUnit() != null)
            product.setUnit(request.getUnit());
        if (request.getStockQty() != null)
            product.setStockQty(request.getStockQty());

        product = productRepository.save(product);
        return DtoMapper.toProductDto(product);
    }

    /**
     * Soft-delete a product (sets active = false).
     */
    @Transactional
    public void deactivate(Long productId, String email) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new EntityNotFoundException("Product not found: " + productId));

        Cooperative coop = cooperativeService.getCooperativeEntityByEmail(email);
        if (!product.getCooperative().getId().equals(coop.getId())) {
            throw new AccessDeniedException("You can only deactivate your own products");
        }

        product.setActive(false);
        productRepository.save(product);
    }

    /**
     * Update AI-generated sheets on a product — called by AiService after
     * generation.
     */
    @Transactional
    public ProductDto updateAiSheets(Long productId, String sheetFr, String sheetEn) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new EntityNotFoundException("Product not found: " + productId));
        product.setAiSheetFr(sheetFr);
        product.setAiSheetEn(sheetEn);
        product = productRepository.save(product);
        return DtoMapper.toProductDto(product);
    }
}
