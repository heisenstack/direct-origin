package ma.coopmarket.dto;

import ma.coopmarket.domain.cooperative.Cooperative;
import ma.coopmarket.domain.order.Order;
import ma.coopmarket.domain.product.Product;
import ma.coopmarket.domain.rfq.Rfq;
import ma.coopmarket.domain.user.User;

/**
 * Central DTO mapper — converts entities to DTOs for API responses.
 */
public final class DtoMapper {

    private DtoMapper() {
    }

    public static UserDto toUserDto(User user) {
        if (user == null)
            return null;
        return UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .role(user.getRole().name())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .build();
    }

    public static CooperativeDto toCooperativeDto(Cooperative coop) {
        if (coop == null)
            return null;
        return CooperativeDto.builder()
                .id(coop.getId())
                .name(coop.getName())
                .region(coop.getRegion())
                .productCategory(coop.getProductCategory())
                .description(coop.getDescription())
                .certifications(coop.getCertificationsList())
                .logoUrl(coop.getLogoUrl())
                .coopScore(coop.getCoopScore())
                .verified(coop.getVerified())
                .phone(coop.getPhone())
                .membersNumber(coop.getMembersNumber())
                .category(coop.getCategory())
                .email(coop.getUser().getEmail())
                .build();
    }

    public static ProductDto toProductDto(Product product) {
        if (product == null)
            return null;
        return ProductDto.builder()
                .id(product.getId())
                .name(product.getName())
                .category(product.getCategory())
                .description(product.getDescription())
                .pricePerUnit(product.getPricePerUnit())
                .unit(product.getUnit())
                .stockQty(product.getStockQty())
                .imageUrl(product.getImageUrl())
                .aiSheetFr(product.getAiSheetFr())
                .aiSheetEn(product.getAiSheetEn())
                .aiSheetEs(product.getAiSheetEs())
                .aiSheetDe(product.getAiSheetDe())
                .aiSheetAr(product.getAiSheetAr())
                .active(product.getActive())
                .cooperative(toCooperativeDto(product.getCooperative()))
                .build();
    }

    public static RfqDto toRfqDto(Rfq rfq) {
        if (rfq == null)
            return null;
        return RfqDto.builder()
                .id(rfq.getId())
                .quantity(rfq.getQuantity())
                .deliveryDate(rfq.getDeliveryDate())
                .message(rfq.getMessage())
                .aiSuggestedPrice(rfq.getAiSuggestedPrice())
                .status(rfq.getStatus().name())
                .product(toProductDto(rfq.getProduct()))
                .buyer(toUserDto(rfq.getBuyer()))
                .createdAt(rfq.getCreatedAt())
                .build();
    }

    public static OrderDto toOrderDto(Order order) {
        if (order == null)
            return null;
        return OrderDto.builder()
                .id(order.getId())
                .totalPrice(order.getTotalPrice())
                .status(order.getStatus().name())
                .rfq(toRfqDto(order.getRfq()))
                .cooperative(toCooperativeDto(order.getCooperative()))
                .buyer(toUserDto(order.getBuyer()))
                .createdAt(order.getCreatedAt())
                .build();
    }
}
