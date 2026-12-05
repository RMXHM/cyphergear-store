package ma.cyphergear.store.order.dto;

import java.math.BigDecimal;
import java.util.Map;

public record OrderItemResponse(
        Long id,
        String type,
        String productId,
        String productName,
        BigDecimal unitPrice,
        int quantity,
        BigDecimal lineTotal,
        Map<String, Object> details
) {
}
