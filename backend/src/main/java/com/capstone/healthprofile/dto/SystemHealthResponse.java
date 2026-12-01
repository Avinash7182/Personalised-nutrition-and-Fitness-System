package com.capstone.healthprofile.dto;

import java.time.Instant;
import java.util.Map;

public record SystemHealthResponse(
        String status,
        Instant timestamp,
        String version,
        Map<String, String> services
) {}

