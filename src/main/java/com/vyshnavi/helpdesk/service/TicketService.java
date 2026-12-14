package com.vyshnavi.helpdesk.service;

import com.vyshnavi.helpdesk.domain.*;
import com.vyshnavi.helpdesk.repository.TicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class TicketService {
    private final TicketRepository repository;

    public TicketService(TicketRepository repository) {
        this.repository = repository;
    }

    public Ticket create(String employeeId, String description,
                         IncidentCategory category, IncidentPriority priority) {
        return repository.save(new Ticket(employeeId, description, category, priority));
    }

    @Transactional(readOnly = true)
    public List<Ticket> findAll() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public Ticket findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new TicketNotFoundException(id));
    }

    public static class TicketNotFoundException extends RuntimeException {
        public TicketNotFoundException(Long id) {
            super("Ticket not found: " + id);
        }
    }
}
