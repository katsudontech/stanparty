'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { RoomState } from '@/games/core/types';
import type { PrivateState } from './rules';

function errorMessage(value: unknown): string { return value && typeof value === 'object' && 'message' in value ? String(value.message) : '通信状況を確認して再試行してください'; }
export function useWordTrio(room: RoomState) {
  const supabase = useMemo(() => createClient(), []);
  const [privateState, setPrivateState] = useState<PrivateState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);
  const initializeInFlight = useRef(false);

  const callApi = useCallback(async (payload: Record<string, unknown>) => {
    const session = await supabase.auth.getSession();
    const token = session.data.session?.access_token;
    if (!token) throw new Error('認証セッションが切れています');
    const response = await fetch('/api/word-trio', { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ roomId: room.id, ...payload }) });
    const body = await response.json().catch(() => ({})) as { data?: unknown; error?: string };
    if (!response.ok) throw new Error(body.error ?? 'ゲーム操作に失敗しました');
    return body.data;
  }, [room.id, supabase]);

  const acceptSnapshot = useCallback((data: unknown) => {
    if (!data || typeof data !== 'object') return;
    const snapshot = data as PrivateState;
    setPrivateState(previous => previous?.matchId === snapshot.matchId && previous.revision > snapshot.revision ? previous : snapshot);
    setError(null);
  }, []);

  const publicGame = room.game_state && typeof room.game_state === 'object'
    ? (room.game_state as { game?: unknown }).game
    : null;
  const snapshotAvailable = room.status === 'finished' || publicGame === 'word-trio';

  const refresh = useCallback(async () => {
    if (!snapshotAvailable) return;
    acceptSnapshot(await callApi({ action: 'snapshot' }));
  }, [acceptSnapshot, callApi, snapshotAvailable]);

  const initialize = useCallback(async (teamCount: number, dangerCount: number) => {
    if (initializeInFlight.current) return;
    initializeInFlight.current = true;
    setError(null);
    try {
      acceptSnapshot(await callApi({ action: 'initialize', value: { teamCount, dangerCount } }));
    } catch (caught: unknown) {
      setError(errorMessage(caught));
      throw caught;
    } finally {
      initializeInFlight.current = false;
    }
  }, [acceptSnapshot, callApi]);

  useEffect(() => {
    if (!snapshotAvailable) return;
    let cancelled = false;
    void Promise.resolve().then(() => { if (!cancelled) return refresh(); }).catch((caught: unknown) => { if (!cancelled) setError(errorMessage(caught)); });
    return () => { cancelled = true; };
  }, [refresh, room.game_state, snapshotAvailable]);

  useEffect(() => {
    const reconnect = () => { void refresh().catch(() => {}); };
    window.addEventListener('online', reconnect);
    document.addEventListener('visibilitychange', reconnect);
    return () => { window.removeEventListener('online', reconnect); document.removeEventListener('visibilitychange', reconnect); };
  }, [refresh]);

  useEffect(() => {
    const channel = supabase.channel(`word-trio-${room.id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${room.id}` }, () => { void refresh().catch((caught: unknown) => setError(errorMessage(caught))); })
      .subscribe((status) => { if (status === 'SUBSCRIBED') void refresh().catch((caught: unknown) => setError(errorMessage(caught))); });
    return () => { void supabase.removeChannel(channel); };
  }, [refresh, room.id, supabase]);

  const action = useCallback(async (actionType: string, payload: Record<string, unknown> = {}): Promise<boolean> => {
    if (inFlight.current) return false;
    inFlight.current = true;
    setError(null);
    try {
      const data = await callApi({ action: actionType, matchId: privateState?.matchId ?? null, expectedRevision: privateState?.revision ?? null, round: privateState?.round, phase: privateState?.phase, actionId: crypto.randomUUID(), ...payload });
      acceptSnapshot(data);
      return true;
    } catch (caught: unknown) { await refresh().catch(() => {}); setError(errorMessage(caught) + '。最新の状態で、もう一度確定してください。'); return false; }
    finally { inFlight.current = false; }
  }, [acceptSnapshot, callApi, privateState, refresh]);

  const retry = () => { void refresh().catch((caught: unknown) => setError(errorMessage(caught))); };
  return { state: privateState, error, action, retry, initialize, snapshotAvailable };
}

