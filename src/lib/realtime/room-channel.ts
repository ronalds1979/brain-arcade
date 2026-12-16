'use client';

import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import type { GameSession, Player, PlayerAnswer } from '@/types/game';
import type { RealtimeChannel } from '@supabase/supabase-js';

export type RoomEvent =
  | {
      type: 'state_changed';
      session: GameSession;
    }
  | {
      type: 'player_joined';
      player: Player;
    }
  | {
      type: 'player_kicked';
      playerId: string;
    }
  | {
      type: 'answer_submitted';
      answer: PlayerAnswer;
    }
  | {
      type: 'sync_refresh';
    };

export class RoomChannel {
  private sessionId: string;
  private onEvent: (event: RoomEvent) => void;
  private supabaseChannel: RealtimeChannel | null = null;
  private broadcastChannel: BroadcastChannel | null = null;
  private storageListener: ((e: StorageEvent) => void) | null = null;

  constructor(sessionId: string, onEvent: (event: RoomEvent) => void) {
    this.sessionId = sessionId;
    this.onEvent = onEvent;
  }

  public subscribe(): void {
    if (typeof window === 'undefined') return;

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      this.supabaseChannel = supabase
        .channel(`room:${this.sessionId}`, {
          config: {
            broadcast: { self: false },
          },
        })
        .on('broadcast', { event: 'room_event' }, ({ payload }) => {
          if (payload) {
            this.onEvent(payload as RoomEvent);
          }
        })
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'sessions',
            filter: `id=eq.${this.sessionId}`,
          },
          (payload) => {
            if (payload.new) {
              this.onEvent({
                type: 'state_changed',
                session: payload.new as GameSession,
              });
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'players',
            filter: `session_id=eq.${this.sessionId}`,
          },
          (payload) => {
            if (payload.eventType === 'INSERT' && payload.new) {
              this.onEvent({
                type: 'player_joined',
                player: payload.new as Player,
              });
            } else if (payload.eventType === 'UPDATE' && payload.new) {
              const p = payload.new as Player;
              if (p.is_kicked) {
                this.onEvent({ type: 'player_kicked', playerId: p.id });
              }
              // ⚡ Bolt: Do not emit sync_refresh on non-kick player UPDATEs (score/streak updates from
              // submit_player_answer). Broadcasting sync_refresh to all N clients + Host caused an O(N^2)
              // Supabase query storm (~2,700+ queries/question in a 30-player room); QUESTION_RESULT already fetches fresh players.
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'player_answers',
            filter: `session_id=eq.${this.sessionId}`,
          },
          (payload) => {
            if (payload.new) {
              this.onEvent({
                type: 'answer_submitted',
                answer: payload.new as PlayerAnswer,
              });
            }
          }
        )
        .subscribe();

      return;
    }

    // Local Arcade Mode: BroadcastChannel + Storage event cross-tab sync
    if (typeof BroadcastChannel !== 'undefined') {
      this.broadcastChannel = new BroadcastChannel(
        `brain-arcade-room-${this.sessionId}`
      );
      this.broadcastChannel.onmessage = (msg) => {
        if (msg.data) {
          this.onEvent(msg.data as RoomEvent);
        }
      };
    }

    this.storageListener = (e: StorageEvent) => {
      if (e.key === 'brain-arcade-local-store-v1') {
        this.onEvent({ type: 'sync_refresh' });
      }
    };
    window.addEventListener('storage', this.storageListener);
  }

  public async emit(event: RoomEvent): Promise<void> {
    if (isSupabaseConfigured()) {
      if (this.supabaseChannel) {
        await this.supabaseChannel.send({
          type: 'broadcast',
          event: 'room_event',
          payload: event,
        });
      }
      return;
    }

    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage(event);
    }
  }

  public unsubscribe(): void {
    if (this.supabaseChannel) {
      const supabase = getSupabaseBrowserClient();
      supabase?.removeChannel(this.supabaseChannel);
      this.supabaseChannel = null;
    }
    if (this.broadcastChannel) {
      this.broadcastChannel.close();
      this.broadcastChannel = null;
    }
    if (this.storageListener && typeof window !== 'undefined') {
      window.removeEventListener('storage', this.storageListener);
      this.storageListener = null;
    }
  }
}
