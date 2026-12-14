package com.vyshnavi.helpdesk.agent;

import com.vyshnavi.helpdesk.domain.IncidentCategory;
import com.vyshnavi.helpdesk.domain.IncidentPriority;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ClassificationAgentTest {
    private final ClassificationAgent agent = new ClassificationAgent();

    @Test
    void classifiesVpnIssue() {
        var result = agent.classify("I cannot connect to the company VPN");
        assertEquals(IncidentCategory.VPN, result.category());
        assertEquals(IncidentPriority.MEDIUM, result.priority());
    }

    @Test
    void marksSecurityIncidentCritical() {
        var result = agent.classify("Possible security breach in my account");
        assertEquals(IncidentPriority.CRITICAL, result.priority());
    }
}
