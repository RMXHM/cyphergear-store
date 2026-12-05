package ma.cyphergear.store.forge;

import ma.cyphergear.store.forge.dto.ForgeLabResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ForgeController {

    private final ForgeService forgeService;

    public ForgeController(ForgeService forgeService) {
        this.forgeService = forgeService;
    }

    @GetMapping("/forge-lab")
    public ForgeLabResponse forgeLab() {
        return forgeService.getForgeLab();
    }
}
