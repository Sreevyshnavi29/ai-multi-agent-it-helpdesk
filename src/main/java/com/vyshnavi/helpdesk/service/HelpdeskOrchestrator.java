package com.vyshnavi.helpdesk.service;

import com.vyshnavi.helpdesk.agent.ClassificationAgent;
import com.vyshnavi.helpdesk.agent.KnowledgeAgent;
import com.vyshnavi.helpdesk.agent.TroubleshootingAgent;
import com.vyshnavi.helpdesk.domain.KnowledgeArticle;
import com.vyshnavi.helpdesk.domain.Ticket;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HelpdeskOrchestrator {
    private final ClassificationAgent classificationAgent;
    private final KnowledgeAgent knowledgeAgent;
    private final TroubleshootingAgent troubleshootingAgent;
    private final TicketService ticketService;

    public HelpdeskOrchestrator(ClassificationAgent classificationAgent,
                                KnowledgeAgent knowledgeAgent,
                                TroubleshootingAgent troubleshootingAgent,
                                TicketService ticketService) {
        this.classificationAgent = classificationAgent;
        this.knowledgeAgent = knowledgeAgent;
        this.troubleshootingAgent = troubleshootingAgent;
        this.ticketService = ticketService;
    }

    public HelpdeskResult handle(String employeeId, String description) {
        var classification = classificationAgent.classify(description);
        KnowledgeArticle article = knowledgeAgent.retrieve(classification.category()).orElse(null);
        List<String> steps = troubleshootingAgent.buildSteps(article);

        boolean escalationRecommended = article == null
                || classification.priority().name().equals("HIGH")
                || classification.priority().name().equals("CRITICAL");

        Ticket ticket = escalationRecommended
                ? ticketService.create(employeeId, description, classification.category(), classification.priority())
                : null;

        return new HelpdeskResult(classification.category().name(), classification.priority().name(),
                article == null ? null : article.id(),
                article == null ? null : article.title(),
                steps, escalationRecommended, ticket == null ? null : ticket.getId());
    }

    public record HelpdeskResult(
            String category,
            String priority,
            String knowledgeArticleId,
            String knowledgeArticleTitle,
            List<String> troubleshootingSteps,
            boolean ticketCreated,
            Long ticketId
    ) {}
}
