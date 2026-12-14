package com.vyshnavi.helpdesk.agent;

import com.vyshnavi.helpdesk.domain.KnowledgeArticle;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class TroubleshootingAgent {
    public List<String> buildSteps(KnowledgeArticle article) {
        return article == null
                ? List.of("No matching knowledge article was found. Submit a ticket for IT support.")
                : article.steps();
    }
}
