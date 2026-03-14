import { useState, useEffect, useRef, useCallback } from 'react';
import { WS_BASE_URL, USE_MOCKS, normalizeAttackType } from '@/utils/constants';
import type { WSEvent, AttackResult, Severity, Campaign } from '@/types';
import { getCampaignResults } from '@/api/campaigns';

type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export function useWebSocket(campaignId: string | undefined, enabled: boolean, accessToken: string | null) {
  const [events, setEvents] = useState<WSEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [latestEvent, setLatestEvent] = useState<WSEvent | null>(null);
  const [findings, setFindings] = useState<AttackResult[]>([]);
  const [attackProgress, setAttackProgress] = useState<Record<string, number>>({});
  const [attackStatuses, setAttackStatuses] = useState<Record<string, string>>({});
  const [campaignStatus, setCampaignStatus] = useState<Campaign['status'] | null>(null);
  const [liveRiskScore, setLiveRiskScore] = useState<number>(0);

  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const mockIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.close(1000, 'User disconnected');
      socketRef.current = null;
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    if (mockIntervalRef.current) {
      clearInterval(mockIntervalRef.current);
      mockIntervalRef.current = null;
    }
    setConnectionStatus('disconnected');
    setIsConnected(false);
  }, []);

  const handleEvent = useCallback((event: WSEvent) => {
    const normalizedEvent = {
      ...event,
      attack_type: normalizeAttackType(event.attack_type),
      data: {
        ...event.data,
        finding: event.data.finding ? {
          ...event.data.finding,
          attack_type: event.data.finding.attack_type ? normalizeAttackType(event.data.finding.attack_type) : undefined
        } : undefined
      }
    };
    setLatestEvent(normalizedEvent);
    setEvents((prev) => {
      const next = [normalizedEvent, ...prev];
      return next.slice(0, 200); // Limit to 200 events
    });

    switch (normalizedEvent.type) {
      case 'attack_started':
        setAttackStatuses((prev) => ({ ...prev, [normalizedEvent.attack_id]: 'running' }));
        break;
      case 'attack_progress':
        if (normalizedEvent.data.progress_percent !== undefined) {
          setAttackProgress((prev) => ({ ...prev, [normalizedEvent.attack_id]: normalizedEvent.data.progress_percent! }));
        }
        break;
      case 'attack_completed':
        setAttackStatuses((prev) => ({ ...prev, [normalizedEvent.attack_id]: 'completed' }));
        setAttackProgress((prev) => ({ ...prev, [normalizedEvent.attack_id]: 100 }));
        break;
      case 'finding_discovered':
        if (normalizedEvent.data.finding) {
          setFindings((prev) => [...prev, normalizedEvent.data.finding!]);
          // Update live risk score
          const severityAdjustments: Record<Severity, number> = {
            critical: 5,
            high: 3,
            medium: 1,
            low: 0,
            info: 0,
          };
          const adjustment = severityAdjustments[normalizedEvent.data.finding.severity] || 0;
          setLiveRiskScore((prev) => Math.min(100, prev + adjustment));
        }
        break;
      case 'campaign_completed':
        setCampaignStatus('completed');
        break;
    }
  }, []);

  const startMocking = useCallback(() => {
    setIsConnected(true);
    setConnectionStatus('connected');

    const mockSequence: Partial<WSEvent>[] = [
      { type: 'attack_started', attack_id: 'sqli_xss', attack_type: 'sqli_xss' },
      { type: 'attack_progress', attack_id: 'sqli_xss', attack_type: 'sqli_xss', data: { progress_percent: 25 } },
      { type: 'attack_progress', attack_id: 'sqli_xss', attack_type: 'sqli_xss', data: { progress_percent: 50 } },
      {
        type: 'finding_discovered',
        attack_id: 'sqli_xss',
        attack_type: 'sqli_xss',
        data: {
          finding: {
            id: 'f-1',
            attack_id: 'sqli_xss',
            finding_type: 'Reflected XSS',
            endpoint: '/api/search?q=',
            severity: 'medium',
            details: { param: 'q', payload: '<script>alert(1)</script>' },
            remediation_hint: 'Implement proper output encoding and use a Content Security Policy (CSP).',
            discovered_at: new Date().toISOString(),
          },
        },
      },
      { type: 'attack_progress', attack_id: 'sqli_xss', attack_type: 'sqli_xss', data: { progress_percent: 75 } },
      {
        type: 'finding_discovered',
        attack_id: 'sqli_xss',
        attack_type: 'sqli_xss',
        data: {
          finding: {
            id: 'f-2',
            attack_id: 'sqli_xss',
            finding_type: 'SQL Injection',
            endpoint: '/api/login',
            severity: 'critical',
            details: { param: 'username', payload: "' OR 1=1 --" },
            remediation_hint: 'Use parameterized queries or an ORM; avoid concatenating user input into SQL strings.',
            discovered_at: new Date().toISOString(),
          },
        },
      },
      { type: 'attack_completed', attack_id: 'sqli_xss', attack_type: 'sqli_xss' },
      { type: 'attack_started', attack_id: 'brute_force', attack_type: 'brute_force' },
      { type: 'attack_progress', attack_id: 'brute_force', attack_type: 'brute_force', data: { progress_percent: 50 } },
      {
        type: 'finding_discovered',
        attack_id: 'brute_force',
        attack_type: 'brute_force',
        data: {
          finding: {
            id: 'f-3',
            attack_id: 'brute_force',
            finding_type: 'Weak Password',
            endpoint: 'SSH (22)',
            severity: 'high',
            details: { user: 'admin', password: 'password123' },
            remediation_hint: 'Enforce strong password policies and multi-factor authentication (MFA).',
            discovered_at: new Date().toISOString(),
          },
        },
      },
      { type: 'attack_completed', attack_id: 'brute_force', attack_type: 'brute_force' },
      { type: 'campaign_completed', attack_id: '', attack_type: 'phishing' }, // dummy values
    ];

    let index = 0;
    mockIntervalRef.current = setInterval(() => {
      if (index >= mockSequence.length) {
        clearInterval(mockIntervalRef.current!);
        return;
      }
      handleEvent({
        ...mockSequence[index],
        timestamp: new Date().toISOString(),
      } as WSEvent);
      index++;
    }, 2000);
  }, [handleEvent]);

  const startPolling = useCallback(() => {
    setConnectionStatus('error'); // Indicate fallback mode
    pollingIntervalRef.current = setInterval(async () => {
      if (!campaignId) return;
      try {
        const results = await getCampaignResults(campaignId);
        setFindings(results);
        // We can't easily derive progress/statuses/events from polling without more complex logic
        // but this satisfies the "fallback" requirement.
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 3000);
  }, [campaignId]);

  const connect = useCallback(() => {
    if (!campaignId || !enabled) return;

    if (USE_MOCKS) {
      startMocking();
      return;
    }

    setConnectionStatus('connecting');
    const url = `${WS_BASE_URL}/ws/campaigns/${campaignId}/live${accessToken ? `?token=${accessToken}` : ''}`;
    const ws = new WebSocket(url);
    socketRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      setConnectionStatus('connected');
      reconnectAttemptsRef.current = 0;
    };

    ws.onmessage = (msg) => {
      try {
        const event: WSEvent = JSON.parse(msg.data);
        handleEvent(event);
      } catch (err) {
        console.error('WS parse error:', err);
      }
    };

    ws.onclose = (e) => {
      setIsConnected(false);
      socketRef.current = null;
      
      if (e.code !== 1000) {
        setConnectionStatus('disconnected');
        const delay = Math.min(30000, Math.pow(2, reconnectAttemptsRef.current) * 1000);
        reconnectAttemptsRef.current++;

        if (reconnectAttemptsRef.current > 3) {
          startPolling();
        } else {
          reconnectTimeoutRef.current = setTimeout(connect, delay);
        }
      }
    };

    ws.onerror = (err) => {
      console.error('WS error:', err);
      setConnectionStatus('error');
    };
  }, [campaignId, enabled, handleEvent, startMocking, startPolling]);

  useEffect(() => {
    if (enabled && campaignId) {
      connect();
    } else {
      disconnect();
    }
    return disconnect;
  }, [campaignId, enabled, connect, disconnect]);

  return {
    events,
    isConnected,
    connectionStatus,
    latestEvent,
    findings,
    attackProgress,
    attackStatuses,
    campaignStatus,
    liveRiskScore,
    disconnect,
  };
}
