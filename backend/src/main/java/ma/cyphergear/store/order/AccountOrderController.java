package ma.cyphergear.store.order;

import ma.cyphergear.store.order.dto.OrderResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/account")
public class AccountOrderController {

    private final OrderService orderService;

    public AccountOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/orders")
    public List<OrderResponse> orders(Authentication authentication) {
        return orderService.getAccountOrders(authentication);
    }

    @GetMapping("/orders/{reference}")
    public OrderResponse order(@PathVariable String reference, Authentication authentication) {
        return orderService.getAccountOrder(reference, authentication);
    }
}
