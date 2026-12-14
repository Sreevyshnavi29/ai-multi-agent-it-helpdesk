package com.vyshnavi.helpdesk.domain;

import java.util.List;

public record KnowledgeArticle(
        String id,
        String title,
        IncidentCategory category,
        List<String> keywords,
        List<String> steps
) {}
