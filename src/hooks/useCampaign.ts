import { useState, useEffect, useCallback, useMemo } from 'react';
import { getCampaign, startCampaign, pauseCampaign, resumeCampaign, getCampaignResults } from '@/api/campaigns';
import { getClient } from '@/api/clients';
import { useWebSocket } from '@/hooks/useWebSocket';
import useAuth from '@/hooks/useAuth';
import type { Campaign, Client, AttackResult } from '@/types';
import { showError, showSuccess, showInfo } from '@/utils/toast';
import { ATTACK_TYPE_LABELS } from '@/utils/constants';

export function useCampaign(id: string | undefined) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [staticFindings, setStaticFindings] = useState<AttackResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [newFindingIds] = useState(new Set<string>());

  const fetchData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const camp = await getCampaign(id);
      setCampaign(camp);
      
      const cl = await getClient(camp.client_id);
      setClient(cl);
      
      if (camp.status === 'completed' || camp.status === 'failed') {
        const resultsRes = await getCampaignResults(id);
        setStaticFindings(resultsRes);
      }
    } catch (err) {
      showError('Failed to load campaign details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // WebSocket for live updates
  const { accessToken } = useAuth();
  const wsEnabled = campaign?.status === 'running' || campaign?.status === 'paused';
  const ws = useWebSocket(id, wsEnabled, accessToken);

  const { latestEvent, findings: liveFindings, campaignStatus: wsCampaignStatus } = ws;

  useEffect(() => {
    if (!latestEvent) return;

    switch (latestEvent.type) {
      case 'attack_started':
        showInfo(`${ATTACK_TYPE_LABELS[latestEvent.attack_type]} module started`);
        break;
      case 'finding_discovered':
        if (latestEvent.data.finding) {
          const f = latestEvent.data.finding;
          newFindingIds.add(f.id);
          if (f.severity === 'critical') {
            showError(`CRITICAL FINDING: ${f.finding_type} on ${f.endpoint}`);
          } else if (f.severity === 'high') {
            showInfo(`High Severity Finding: ${f.finding_type}`);
          }
        }
        break;
      case 'campaign_completed':
        showSuccess('Campaign completed!');
        setCampaign(prev => prev ? { ...prev, status: 'completed' } : null);
        break;
      case 'error':
        showError(`WebSocket error: ${latestEvent.data.message}`);
        break;
    }
  }, [latestEvent, newFindingIds]);

  const handleStart = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      await startCampaign(id);
      showSuccess('Campaign started');
      setCampaign(prev => prev ? { ...prev, status: 'running', started_at: new Date().toISOString() } : null);
    } catch (err) {
      showError('Failed to start campaign');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePause = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      await pauseCampaign(id);
      showSuccess('Campaign paused');
      setCampaign(prev => prev ? { ...prev, status: 'paused' } : null);
    } catch (err) {
      showError('Failed to pause campaign');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResume = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      await resumeCampaign(id);
      showSuccess('Campaign resumed');
      setCampaign(prev => prev ? { ...prev, status: 'running' } : null);
    } catch (err) {
      showError('Failed to resume campaign');
    } finally {
      setActionLoading(false);
    }
  };

  // Combine findings
  const allFindings = useMemo(() => {
    const combined = [...staticFindings, ...liveFindings];
    // De-duplicate by ID
    const unique = Array.from(new Map(combined.map(f => [f.id, f])).values());
    return unique;
  }, [staticFindings, liveFindings]);

  const currentStatus: Campaign['status'] | undefined = wsCampaignStatus || campaign?.status;

  return {
    campaign,
    client,
    allFindings,
    newFindingIds,
    loading,
    actionLoading,
    currentStatus,
    ...ws,
    handleStart,
    handlePause,
    handleResume,
    refresh: fetchData,
  };
}
