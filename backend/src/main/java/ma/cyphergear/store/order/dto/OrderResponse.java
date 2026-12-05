package ma.cyphergear.store.order.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        String reference,
        String status,
        String paymentMethod,
        CustomerResponse customer,
        BigDecimal subtotal,
        BigDecimal deliveryFee,
        BigDecimal total,
        Instant createdAt,
        Instant updatedAt,
        List<OrderItemResponse> items,
        Long userId
) {
}
