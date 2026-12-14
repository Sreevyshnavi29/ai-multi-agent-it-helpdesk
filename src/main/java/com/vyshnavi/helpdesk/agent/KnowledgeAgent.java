package com.vyshnavi.helpdesk.agent;

import com.vyshnavi.helpdesk.domain.IncidentCategory;
import com.vyshnavi.helpdesk.domain.KnowledgeArticle;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class KnowledgeAgent {
    private final List<KnowledgeArticle> articles = List.of(
            new KnowledgeArticle("KB-VPN-001", "VPN connection basics", IncidentCategory.VPN,
                    List.of("vpn", "remote", "connect", "connection"),
                    List.of("Confirm that your internet connection is working.",
                            "Disconnect and reconnect the VPN client.",
                            "Restart the VPN client and try again.",
                            "If the issue continues, record the error message and contact IT support.")),
            new KnowledgeArticle("KB-NET-001", "Basic network troubleshooting", IncidentCategory.NETWORK,
                    List.of("wifi", "wi-fi", "internet", "network", "connectivity"),
                    List.of("Check whether other websites or services are reachable.",
                            "Reconnect to the approved network.",
                            "Restart your device's network connection.",
                            "If multiple colleagues are affected, report a possible network outage.")),
            new KnowledgeArticle("KB-ACC-001", "Account access checks", IncidentCategory.ACCESS,
                    List.of("password", "login", "access", "permission", "locked"),
                    List.of("Check that your username is entered correctly.",
                            "Confirm that Caps Lock is not enabled.",
                            "Use your organization's approved password-reset process.",
                            "Contact IT support if your account remains locked.")),
            new KnowledgeArticle("KB-EMAIL-001", "Email troubleshooting", IncidentCategory.EMAIL,
                    List.of("email", "outlook", "mailbox"),
                    List.of("Check your network connection.",
                            "Restart the email application.",
                            "Check whether the mailbox is accessible through the approved web client.",
                            "Contact IT support if sending or receiving still fails."))
    );

    public Optional<KnowledgeArticle> retrieve(IncidentCategory category) {
        return articles.stream().filter(article -> article.category() == category).findFirst();
    }
}
