import React, { useState, useCallback } from 'react';
import { MessageSquare, Sparkles, Loader2, TrendingUp, TrendingDown, Minus, Youtube, Database, CheckCircle2, XCircle } from 'lucide-react';

/**
 * Toxic Comment Detector Application
 *
 * Architecture: Feature-based modular React application
 * - /services: YouTube API & ML model services
 * - /hooks: Custom React hooks for state management
 * - /components: Reusable UI components
 * - /types: TypeScript type definitions
 * - /utils: Helper functions
 */

// ============================================================================
// SERVICES (/src/services/toxicity.service.ts)
// ============================================================================
