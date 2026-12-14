package com.vyshnavi.helpdesk.api;

import com.vyshnavi.helpdesk.service.HelpdeskOrchestrator;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/helpdesk")
public class HelpdeskController {
    private final HelpdeskOrchestrator orchestrator;

    public HelpdeskController(HelpdeskOrchestrator orchestrator) {
        this.orchestrator = orchestrator;
    }

    @PostMapping("/requests")
    public ResponseEntity<HelpdeskOrchestrator.HelpdeskResult> submit(
            @Valid @RequestBody HelpdeskRequest request) {
        return ResponseEntity.ok(orchestrator.handle(request.employeeId(), request.description()));
    }

    public record HelpdeskRequest(
            @NotBlank @Size(max = 80) String employeeId,
            @NotBlank @Size(max = 2000) String description
    ) {}
}
