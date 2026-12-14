package com.vyshnavi.helpdesk.agent;

import com.vyshnavi.helpdesk.domain.IncidentCategory;
import com.vyshnavi.helpdesk.domain.IncidentPriority;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class ClassificationAgent {

    public ClassificationResult classify(String description) {
        String text = description.toLowerCase(Locale.ROOT);

        IncidentCategory category;
        if (containsAny(text, "vpn", "virtual private network")) category = IncidentCategory.VPN;
        else if (containsAny(text, "wifi", "wi-fi", "internet", "network", "connectivity")) category = IncidentCategory.NETWORK;
        else if (containsAny(text, "laptop", "keyboard", "monitor", "printer", "hardware")) category = IncidentCategory.HARDWARE;
        else if (containsAny(text, "email", "outlook", "mailbox")) category = IncidentCategory.EMAIL;
        else if (containsAny(text, "password", "login", "access", "permission", "locked")) category = IncidentCategory.ACCESS;
        else if (containsAny(text, "install", "application", "software", "crash", "error")) category = IncidentCategory.SOFTWARE;
        else category = IncidentCategory.OTHER;

        IncidentPriority priority = containsAny(text, "security breach", "data leak", "ransomware", "production down")
                ? IncidentPriority.CRITICAL
                : containsAny(text, "urgent", "cannot work", "entire team", "blocked")
                    ? IncidentPriority.HIGH
                    : IncidentPriority.MEDIUM;

        return new ClassificationResult(category, priority);
    }

    private boolean containsAny(String text, String... terms) {
        for (String term : terms) if (text.contains(term)) return true;
        return false;
    }

    public record ClassificationResult(IncidentCategory category, IncidentPriority priority) {}
}
