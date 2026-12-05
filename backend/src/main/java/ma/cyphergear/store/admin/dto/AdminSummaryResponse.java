package ma.cyphergear.store.admin.dto;

import ma.cyphergear.store.order.dto.OrderResponse;

import java.math.BigDecimal;
import java.util.List;

public record AdminSummaryResponse(
        long productCount,
        long lowStockCount,
        long orderCount,
        long placedCount,
        BigDecimal revenue,
        List<OrderResponse> recentOrders
) {
}
