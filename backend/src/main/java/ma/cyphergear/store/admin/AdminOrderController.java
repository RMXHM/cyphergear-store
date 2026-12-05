package ma.cyphergear.store.admin;

import jakarta.validation.Valid;
import ma.cyphergear.store.admin.dto.AdminSummaryResponse;
import ma.cyphergear.store.admin.dto.StatusUpdateRequest;
import ma.cyphergear.store.order.OrderService;
import ma.cyphergear.store.order.dto.OrderResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminOrderController {

    private final OrderService orderService;
    private final AdminSummaryService summaryService;

    public AdminOrderController(OrderService orderService, AdminSummaryService summaryService) {
        this.orderService = orderService;
        this.summaryService = summaryService;
    }

    @GetMapping("/summary")
    public AdminSummaryResponse summary() {
        return summaryService.summary();
    }

    @GetMapping("/orders")
    public List<OrderResponse> orders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q
    ) {
        return orderService.getAdminOrders(status, q);
    }

    @GetMapping("/orders/{id}")
    public OrderResponse order(@PathVariable Long id) {
        return orderService.getAdminOrder(id);
    }

    @PatchMapping("/orders/{id}/status")
    public OrderResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request
    ) {
        return orderService.updateStatus(id, request.status());
    }
}
