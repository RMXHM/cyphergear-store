package ma.cyphergear.store.admin;

import ma.cyphergear.store.admin.dto.AdminSummaryResponse;
import ma.cyphergear.store.catalog.ProductRepository;
import ma.cyphergear.store.order.Order;
import ma.cyphergear.store.order.OrderRepository;
import ma.cyphergear.store.order.OrderService;
import ma.cyphergear.store.order.OrderStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class AdminSummaryService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final OrderService orderService;

    public AdminSummaryService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            OrderService orderService
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.orderService = orderService;
    }

    @Transactional(readOnly = true)
    public AdminSummaryResponse summary() {
        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc();
        BigDecimal revenue = orders.stream()
                .filter(order -> order.getStatus() != OrderStatus.CANCELLED)
                .map(Order::getTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        long placed = orders.stream().filter(order -> order.getStatus() == OrderStatus.PLACED).count();
        return new AdminSummaryResponse(
                productRepository.count(),
                productRepository.countByStockLessThanEqual(5),
                orders.size(),
                placed,
                revenue,
                orders.stream().limit(5).map(orderService::toResponse).toList()
        );
    }
}
