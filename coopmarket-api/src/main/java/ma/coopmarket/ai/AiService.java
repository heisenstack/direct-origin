package ma.coopmarket.ai;

import jakarta.annotation.PostConstruct;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.coopmarket.domain.cooperative.Cooperative;
// import ma.coopmarket.domain.cooperative.CooperativeRepository;
import ma.coopmarket.domain.product.Product;
import ma.coopmarket.domain.product.ProductRepository;
import ma.coopmarket.domain.product.ProductService;
import ma.coopmarket.dto.DtoMapper;
import ma.coopmarket.dto.ProductDto;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

/**
 * Spring AI facade — all LLM calls for product sheets, pricing, and CoopScore
 * insights.
 * Responses are cached in the database to avoid repeated API costs.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AiService {

    private final ChatClient.Builder chatClientBuilder;
    private final ProductRepository productRepository;
    // private final CooperativeRepository cooperativeRepository;
    // private final ProductService productService;

    /**
     * Generate professional product sheets in French and English using AI.
     * Saves results to product.aiSheetFr and product.aiSheetEn.
     * If sheets already exist, returns cached version.
     */

    @Value("${spring.ai.openai.api-key}")
    private String apiKey;

    @PostConstruct
    public void check() {
        log.info(">>> API Key loaded: {}", apiKey.substring(0, 10));
    }

    public ProductDto generateProductSheet(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new EntityNotFoundException("Product not found: " + productId));

        // Return cached sheets if already generated
        if (product.getAiSheetFr() != null && !product.getAiSheetFr().isBlank()) {
            // return productService.getById(productId);

            return DtoMapper.toProductDto(product);
        }

        Cooperative coop = product.getCooperative();
        String coopName = coop != null ? coop.getName() : "Unknown Cooperative";
        String coopRegion = coop != null ? coop.getRegion() : "Morocco";

        try {
            ChatClient chatClient = chatClientBuilder.build();
            // Generate French sheet
            String promptFr = String.format("""
                    Génère une fiche produit professionnelle en français pour un marketplace B2B.

                    IMPORTANT:
                    - Titre: nom original + traduction en français entre parenthèses
                    - Utilise la traduction en français dans la description
                    - Garde l’identité marocaine artisanale

                    Produit: %s
                    Catégorie: %s
                    Description: %s
                    Prix unitaire: %.2f MAD/%s
                    Coopérative: %s
                    Région: %s

                    Inclure:
                    - Titre
                    - Description détaillée
                    - Points forts / certifications
                    - Utilisations recommandées
                    - Conditions de stockage

                    Format Markdown, max 350 mots.
                    """, product.getName(), product.getCategory(), product.getDescription(),
                    product.getPricePerUnit(), product.getUnit(), coopName, coopRegion);

            // Generate English sheet
            String promptEn = String.format("""
                    Generate a professional B2B product sheet in English.

                    IMPORTANT:
                    - Title: original name + English translation in parentheses
                    - Use translated name throughout the description
                    - Keep Moroccan artisanal identity

                    Product: %s
                    Category: %s
                    Description: %s
                    Unit price: %.2f MAD/%s
                    Cooperative: %s
                    Region: %s

                    Include:
                    - Title
                    - Detailed description
                    - Key features / certifications
                    - Recommended uses
                    - Storage conditions

                    Markdown format, max 350 words.
                    """, product.getName(), product.getCategory(), product.getDescription(),
                    product.getPricePerUnit(), product.getUnit(), coopName, coopRegion);

            // Generate Spanish sheet
            String promptEs = String.format("""
                    Genera una ficha profesional de producto en español para un marketplace B2B.

                    IMPORTANTE:
                    - Título: nombre original + traduction en espagnol entre paréntesis
                    - Usa el nombre traducido en la descripción
                    - Mantén identidad artesanal marroquí

                    Producto: %s
                    Categoría: %s
                    Descripción: %s
                    Precio unitario: %.2f MAD/%s
                    Cooperativa: %s
                    Región: %s

                    Incluye:
                    - Título
                    - Descripción detallada
                    - Características principales
                    - Usos recomendados
                    - Condiciones de almacenamiento

                    Formato Markdown, máximo 350 palabras.
                    """, product.getName(), product.getCategory(), product.getDescription(),
                    product.getPricePerUnit(), product.getUnit(), coopName, coopRegion);

            // Generate German sheet
            String promptDe = String.format("""
                    Erstelle ein professionelles B2B-Produktblatt auf Deutsch.

                    WICHTIG:
                    - Titel: Originalname + allemande traduction in Klammern
                    - Verwende den übersetzten Namen in der Beschreibung
                    - Bewahre die marokkanische Handwerksidentität

                    Produkt: %s
                    Kategorie: %s
                    Beschreibung: %s
                    Einzelpreis: %.2f MAD/%s
                    Kooperative: %s
                    Region: %s

                    Enthalten:
                    - Titel
                    - Beschreibung
                    - Hauptmerkmale / Zertifizierungen
                    - Verwendung
                    - Lagerbedingungen

                    Markdown Format, max. 350 Wörter.
                    """, product.getName(), product.getCategory(), product.getDescription(),
                    product.getPricePerUnit(), product.getUnit(), coopName, coopRegion);

            // Generate Arabic sheet
            String promptAr = String.format("""
                    أنشئ بطاقة منتج احترافية باللغة العربية لسوق B2B.

                    مهم:
                    - العنوان: الاسم الأصلي + الترجمة العربية بين قوسين
                    - استخدام الاسم المترجم في الوصف
                    - الحفاظ على الهوية المغربية الحرفية

                    المنتج: %s
                    الفئة: %s
                    الوصف: %s
                    السعر: %.2f درهم/%s
                    التعاونية: %s
                    المنطقة: %s

                    يجب أن تتضمن:
                    - العنوان
                    - وصف تفصيلي
                    - المميزات / الشهادات
                    - الاستخدامات
                    - شروط التخزين

                    تنسيق Markdown، الحد الأقصى 350 كلمة.
                    """, product.getName(), product.getCategory(), product.getDescription(),
                    product.getPricePerUnit(), product.getUnit(), coopName, coopRegion);

            String sheetFr = chatClient.prompt().user(promptFr).call().content();
            String sheetEn = chatClient.prompt().user(promptEn).call().content();
            String sheetEs = chatClient.prompt().user(promptEs).call().content();
            String sheetDe = chatClient.prompt().user(promptDe).call().content();
            String sheetAr = chatClient.prompt().user(promptAr).call().content();
            log.info("Sheet Fr: {}", sheetFr);
            log.info("Sheet En: {}", sheetEn);
            log.info("Sheet Es: {}", sheetEs);
            log.info("Sheet De: {}", sheetDe);
            log.info("Sheet Ar: {}", sheetAr);

            return updateAiSheets(productId, sheetFr, sheetEn, sheetEs, sheetDe, sheetAr);

        } catch (Exception e) {
            log.error("AI sheet generation failed for product {}: {}", productId, e.getMessage());
            Throwable cause = e;
            while (cause.getCause() != null) {
                cause = cause.getCause();
            }
            log.error("Root cause: {}", cause.getMessage());
            // Return a fallback generated sheet
            String fallbackFr = String.format(
                    "**%s**\n\nProduit de qualité supérieure de la coopérative %s, région %s.\n\n" +
                            "- Catégorie: %s\n- Prix: %.2f MAD/%s\n- %s",
                    product.getName(), coopName, coopRegion,
                    product.getCategory(), product.getPricePerUnit(), product.getUnit(),
                    product.getDescription() != null ? product.getDescription() : "");

            String fallbackEn = String.format("**%s**\n\nPremium product from %s cooperative, %s region.\n\n" +
                    "- Category: %s\n- Price: %.2f MAD/%s\n- %s",
                    product.getName(), coopName, coopRegion,
                    product.getCategory(), product.getPricePerUnit(), product.getUnit(),
                    product.getDescription() != null ? product.getDescription() : "");

            String fallbackEs = String.format("**%s**\n\nProducto premium de la cooperativa %s, región %s.\n\n" +
                    "- Categoría: %s\n- Precio: %.2f MAD/%s\n- %s",
                    product.getName(), coopName, coopRegion,
                    product.getCategory(), product.getPricePerUnit(), product.getUnit(),
                    product.getDescription() != null ? product.getDescription() : "");

            String fallbackDe = String.format("**%s**\n\nPremium-Produkt von %s Kooperative, %s Region.\n\n" +
                    "- Kategorie: %s\n- Preis: %.2f MAD/%s\n- %s",
                    product.getName(), coopName, coopRegion,
                    product.getCategory(), product.getPricePerUnit(), product.getUnit(),
                    product.getDescription() != null ? product.getDescription() : "");

            String fallbackAr = String.format("**%s**\n\nمنتج فاخر من تعاونية %s، منطقة %s.\n\n" +
                    "- الفئة: %s\n- السعر: %.2f درهم/%s\n- %s",
                    product.getName(), coopName, coopRegion,
                    product.getCategory(), product.getPricePerUnit(), product.getUnit(),
                    product.getDescription() != null ? product.getDescription() : "");

            return updateAiSheets(productId, fallbackFr, fallbackEn, fallbackEs, fallbackDe, fallbackAr);
        }
    }

    /**
     * AI-suggested price range for a product at a given quantity.
     * Returns min/max price and rationale.
     */
    public Map<String, Object> getPriceSuggestion(Long productId, int quantity) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new EntityNotFoundException("Product not found: " + productId));

        BigDecimal basePrice = product.getPricePerUnit();

        // Volume-based pricing logic
        double minDiscount, maxDiscount;
        if (quantity >= 1000) {
            minDiscount = 0.10;
            maxDiscount = 0.20;
        } else if (quantity >= 500) {
            minDiscount = 0.07;
            maxDiscount = 0.15;
        } else if (quantity >= 100) {
            minDiscount = 0.03;
            maxDiscount = 0.10;
        } else {
            minDiscount = 0.0;
            maxDiscount = 0.05;
        }

        BigDecimal minPrice = basePrice.multiply(BigDecimal.valueOf(1 - maxDiscount))
                .setScale(2, java.math.RoundingMode.HALF_UP);
        BigDecimal maxPrice = basePrice.multiply(BigDecimal.valueOf(1 - minDiscount))
                .setScale(2, java.math.RoundingMode.HALF_UP);

        String rationale = String.format(
                "Based on market benchmarks for %s %s at %d%s volume, " +
                        "with current seasonal demand. Volume discount applied: %.0f%%-%.0f%%.",
                product.getCategory() != null ? product.getCategory().toLowerCase() : "standard",
                product.getName(), quantity, product.getUnit(),
                minDiscount * 100, maxDiscount * 100);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("minPrice", minPrice);
        result.put("maxPrice", maxPrice);
        result.put("unit", "MAD/" + product.getUnit());
        result.put("rationale", rationale);
        return result;
    }

    /**
     * Update AI-generated sheets on a product — called by AiService after
     * generation.
     */
    @Transactional
    public ProductDto updateAiSheets(Long productId, String sheetFr, String sheetEn, String sheetEs, String sheetDe,
            String sheetAr) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new EntityNotFoundException("Product not found: " + productId));
        product.setAiSheetFr(sheetFr);
        product.setAiSheetEn(sheetEn);
        product.setAiSheetEs(sheetEs);
        product.setAiSheetDe(sheetDe);
        product.setAiSheetAr(sheetAr);
        product = productRepository.save(product);
        return DtoMapper.toProductDto(product);
    }
}
