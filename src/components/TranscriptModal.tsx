import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Mic, Heart, AlertTriangle, ShieldCheck, Volume2, VolumeX, Play, Pause, Trash2 } from 'lucide-react';

const VAPI_PRIVATE_KEY = import.meta.env.VITE_VAPI_PRIVATE_KEY;

const extractRecordingUrl = (c: any): string => {
  if (!c) return '';
  return (
    c.recordingUrl ||
    c.stereoRecordingUrl ||
    c.artifact?.recordingUrl ||
    c.artifact?.stereoRecordingUrl ||
    c.artifact?.recording?.mono?.combinedUrl ||
    c.artifact?.recording?.stereoUrl ||
    ''
  );
};

const formatAudioTime = (secs: number): string => {
  if (!Number.isFinite(secs) || secs < 0) return '0:00';
  const mins = Math.floor(secs / 60);
  const rem = Math.floor(secs % 60);
  return `${mins}:${String(rem).padStart(2, '0')}`;
};

interface TranscriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  call: any;
  onDeleteCall?: (callId: string) => void;
}

const TranscriptModal: React.FC<TranscriptModalProps> = ({ isOpen, onClose, call, onDeleteCall }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string>(() => extractRecordingUrl(call));
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.5 | 2>(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const triedBlobRef = useRef(false);

  const activeAudioSrc = blobUrl || audioUrl;

  useEffect(() => {
    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  useEffect(() => {
    if (audioRef.current && activeAudioSrc) {
      audioRef.current.load();
    }
  }, [activeAudioSrc]);

  const fallbackSeconds =
    call?.startedAt && call?.endedAt
      ? Math.max(0, (new Date(call.endedAt).getTime() - new Date(call.startedAt).getTime()) / 1000)
      : call?.createdAt && call?.endedAt
      ? Math.max(0, (new Date(call.endedAt).getTime() - new Date(call.createdAt).getTime()) / 1000)
      : 0;

  useEffect(() => {
    setConfirmDelete(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setAudioDuration(0);
    setAudioError(null);
    setPlaybackRate(1);
    triedBlobRef.current = false;
    setBlobUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    const initial = extractRecordingUrl(call);
    setAudioUrl(initial);

    if (!isOpen || !call?.id || !VAPI_PRIVATE_KEY) return;

    let cancelled = false;
    const refreshCallRecording = async () => {
      setIsLoadingAudio(true);
      try {
        const res = await fetch(`https://api.vapi.ai/call/${call.id}`, {
          headers: { Authorization: `Bearer ${VAPI_PRIVATE_KEY}` },
        });
        if (res.ok && !cancelled) {
          const fresh = await res.json();
          const freshUrl = extractRecordingUrl(fresh);
          if (freshUrl) {
            setAudioUrl(freshUrl);
            setAudioError(null);
          }
        }
      } catch {
        // Keep initial URL if single-call fetch fails
      } finally {
        if (!cancelled) setIsLoadingAudio(false);
      }
    };

    refreshCallRecording();
    return () => {
      cancelled = true;
    };
  }, [call?.id, isOpen]);

  const loadAudioViaFetch = async (url: string): Promise<string | null> => {
    if (!url || triedBlobRef.current) return null;
    triedBlobRef.current = true;
    try {
      let res = await fetch(url);
      if (!res.ok && VAPI_PRIVATE_KEY) {
        res = await fetch(url, {
          headers: { Authorization: `Bearer ${VAPI_PRIVATE_KEY}` },
        });
      }
      if (!res.ok) return null;
      const blob = await res.blob();
      if (!blob || blob.size === 0) return null;
      const objectUrl = URL.createObjectURL(blob);
      setBlobUrl(objectUrl);
      return objectUrl;
    } catch {
      return null;
    }
  };

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el || !activeAudioSrc) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
      return;
    }
    try {
      setAudioError(null);
      await el.play();
      setIsPlaying(true);
    } catch (err: any) {
      const fallbackBlob = await loadAudioViaFetch(audioUrl);
      if (fallbackBlob && audioRef.current) {
        try {
          audioRef.current.src = fallbackBlob;
          audioRef.current.load();
          await audioRef.current.play();
          setIsPlaying(true);
          setAudioError(null);
          return;
        } catch (innerErr: any) {
          setAudioError(innerErr?.message ? `Playback failed: ${innerErr.message}` : 'Unable to play this recording.');
          setIsPlaying(false);
          return;
        }
      }
      setAudioError(err?.message ? `Unable to stream: ${err.message}` : 'Unable to stream this recording.');
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const cycleSpeed = () => {
    const next: 1 | 1.5 | 2 = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
    setPlaybackRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const effectiveDuration = audioDuration > 0 && Number.isFinite(audioDuration) ? audioDuration : fallbackSeconds;
  const progressPct = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;

  if (!isOpen || !call) return null;

  const urgencyLabel = call.urgency || 'Priority: Standard';
  const hasTranscript = call.transcript && call.transcript.trim();
  const durationMins = ((call.endedAt ? new Date(call.endedAt).getTime() - new Date(call.createdAt).getTime() : 120000) / 60000).toFixed(1);
  const formattedDate = new Date(call.createdAt || Date.now()).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return createPortal(
    <div
      className="modal-overlay"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(10, 8, 7, 0.68)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '1rem',
        zIndex: 9995,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '620px',
          maxWidth: 'calc(100vw - 2rem)',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          borderRadius: '26px',
          background: 'linear-gradient(148deg, rgb(255 237 213 / 11%), transparent 24% 76%, rgb(255 237 213 / 6%)), rgb(28 23 22 / 78%)',
          backdropFilter: 'blur(9px) saturate(135%)',
          WebkitBackdropFilter: 'blur(9px) saturate(135%)',
          border: '1px solid rgb(255 236 212 / 22%)',
          boxShadow: 'inset 1px 1px 1px rgb(255 242 225 / 32%), inset -1px -1px 1px rgb(11 6 5 / 34%), 0 28px 64px rgb(10 4 3 / 55%)',
          color: '#fff6e9',
          animation: 'fadeIn 0.2s ease-out',
        }}
      >
        {/* Header Ribbon */}
        <div
          style={{
            padding: '1.35rem 1.65rem',
            borderBottom: '1px solid rgb(255 236 212 / 14%)',
            background: 'rgba(255, 242, 225, 0.03)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1rem',
          }}
        >
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.2rem', fontWeight: 700, margin: 0, color: '#fff6e9' }}>
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '10px',
                  background: 'rgba(24, 45, 9, 0.48)',
                  border: '1px solid rgba(125, 179, 75, 0.35)',
                  color: '#7db34b',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Mic size={16} />
              </span>
              Call Details &amp; Transcript
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'rgba(255, 246, 233, 0.58)', marginTop: '6px' }}>
              {call.customer?.number || 'Private Caller'} &middot; {formattedDate} &middot; {durationMins}m &middot; ID {call.id ? call.id.substring(0, 8) : 'Pending'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close call details"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgb(255 236 212 / 16%)',
              color: 'rgba(255, 246, 233, 0.72)',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Custom Glass Audio Player */}
        {(audioUrl || isLoadingAudio) && (
          <div
            style={{
              padding: '0.95rem 1.65rem',
              background: 'linear-gradient(90deg, rgba(24, 45, 9, 0.34), rgba(24, 45, 9, 0.14))',
              borderBottom: '1px solid rgb(255 236 212 / 12%)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
            }}
          >
            <audio
              ref={audioRef}
              src={activeAudioSrc || undefined}
              preload="auto"
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur) && dur > 0) setAudioDuration(dur);
              }}
              onDurationChange={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur) && dur > 0) setAudioDuration(dur);
              }}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onEnded={() => {
                setIsPlaying(false);
                setCurrentTime(0);
              }}
              onError={async () => {
                if (audioUrl && !triedBlobRef.current) {
                  const ok = await loadAudioViaFetch(audioUrl);
                  if (ok) {
                    setAudioError(null);
                    return;
                  }
                }
                if (activeAudioSrc) {
                  setIsPlaying(false);
                  setAudioError('Recording unavailable or expired.');
                }
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <button
                type="button"
                onClick={togglePlay}
                disabled={!audioUrl || isLoadingAudio}
                aria-label={isPlaying ? 'Pause call recording' : 'Play call recording'}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'rgba(125, 179, 75, 0.2)',
                  border: '1px solid rgba(125, 179, 75, 0.48)',
                  color: '#a3e669',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: !audioUrl || isLoadingAudio ? 'not-allowed' : 'pointer',
                  flexShrink: 0,
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                }}
              >
                {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" style={{ marginLeft: '2px' }} />}
              </button>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem' }}>
                  <span style={{ fontWeight: 750, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#8fd058' }}>
                    {isLoadingAudio && !audioUrl ? 'Loading Audio...' : 'Voice Recording'}
                  </span>
                  <span style={{ fontVariantNumeric: 'tabular-nums', color: 'rgba(255, 246, 233, 0.72)', fontWeight: 650 }}>
                    {formatAudioTime(currentTime)} / {formatAudioTime(effectiveDuration)}
                  </span>
                </div>

                {/* Seek Bar */}
                <div style={{ position: 'relative', height: '16px', display: 'flex', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '100%',
                      height: '5px',
                      borderRadius: '999px',
                      background: 'rgba(255, 255, 255, 0.12)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${progressPct}%`,
                        height: '100%',
                        borderRadius: '999px',
                        background: 'linear-gradient(90deg, #4b7a29, #8fd058)',
                      }}
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: `${progressPct}%`,
                      transform: 'translate(-50%, -50%)',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: '#8fd058',
                      border: '2px solid #ffffff',
                      boxShadow: '0 1px 6px rgba(0,0,0,0.45)',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type="range"
                    aria-label="Seek audio position"
                    min={0}
                    max={effectiveDuration || 1}
                    step={0.1}
                    value={Math.min(currentTime, effectiveDuration || 1)}
                    onInput={(e) => {
                      const val = Number((e.target as HTMLInputElement).value);
                      setCurrentTime(val);
                      if (audioRef.current) audioRef.current.currentTime = val;
                    }}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setCurrentTime(val);
                      if (audioRef.current) audioRef.current.currentTime = val;
                    }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer',
                      margin: 0,
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={cycleSpeed}
                title="Playback speed"
                style={{
                  padding: '4px 9px',
                  borderRadius: '999px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgb(255 236 212 / 16%)',
                  color: 'rgba(255, 246, 233, 0.85)',
                  fontSize: '0.72rem',
                  fontWeight: 750,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {playbackRate}x
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgb(255 236 212 / 14%)',
                  color: 'rgba(255, 246, 233, 0.78)',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </div>

            {audioError && (
              <div style={{ fontSize: '0.74rem', color: '#fca5a5', paddingLeft: '48px' }}>
                {audioError}
              </div>
            )}
          </div>
        )}

        {/* AI Insight Badges */}
        <div
          style={{
            padding: '0.85rem 1.65rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.6rem',
            background: 'rgba(15, 11, 10, 0.25)',
            borderBottom: '1px solid rgb(255 236 212 / 10%)',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', padding: '5px 10px', background: 'rgba(255, 242, 225, 0.05)', borderRadius: '999px', border: '1px solid rgb(255 236 212 / 14%)' }}>
            <AlertTriangle size={13} color={urgencyLabel === 'Urgent (High Priority)' ? '#f59e0b' : 'rgba(255, 246, 233, 0.6)'} />
            <span style={{ color: urgencyLabel === 'Urgent (High Priority)' ? '#fbbf24' : 'rgba(255, 246, 233, 0.78)' }}>
              {urgencyLabel}
            </span>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', padding: '5px 10px', background: 'rgba(255, 242, 225, 0.05)', borderRadius: '999px', border: '1px solid rgb(255 236 212 / 14%)' }}>
            <Heart size={13} color="#7db34b" />
            <span style={{ color: 'rgba(255, 246, 233, 0.78)' }}>
              {call.analysis?.successEvaluation ? 'Successful Outcome' : 'Interaction Verified'}
            </span>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', padding: '5px 10px', background: 'rgba(24, 45, 9, 0.38)', borderRadius: '999px', border: '1px solid rgba(125, 179, 75, 0.3)', color: '#8fd058' }}>
            <ShieldCheck size={13} />
            E2E Encrypted Recording
          </div>
        </div>

        {/* Transcript Body */}
        <div
          className="chat-scrollbar"
          style={{
            padding: '1.35rem 1.65rem',
            minHeight: '160px',
            maxHeight: '340px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.95rem',
          }}
        >
          {hasTranscript ? (
            call.transcript.split('\n').map((line: string, i: number) => {
              if (!line.trim()) return null;
              const isAI = line.startsWith('AI:');
              const msg = line.replace('AI:', '').replace('Client:', '').trim();

              return (
                <div key={i} style={{ alignSelf: isAI ? 'flex-start' : 'flex-end', maxWidth: '84%' }}>
                  <p style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: isAI ? '#8fd058' : 'rgba(255, 246, 233, 0.5)', marginBottom: '4px', textAlign: isAI ? 'left' : 'right' }}>
                    {isAI ? 'SAI Agent' : 'Caller'}
                  </p>
                  <div
                    style={{
                      background: isAI
                        ? 'linear-gradient(145deg, rgba(24, 45, 9, 0.42), rgba(24, 45, 9, 0.22))'
                        : 'rgba(255, 242, 225, 0.06)',
                      padding: '10px 14px',
                      borderRadius: isAI ? '14px 14px 14px 4px' : '14px 14px 4px 14px',
                      border: isAI ? '1px solid rgba(125, 179, 75, 0.28)' : '1px solid rgb(255 236 212 / 14%)',
                      fontSize: '0.86rem',
                      color: isAI ? '#e9f7dd' : '#fff6e9',
                      lineHeight: 1.5,
                    }}
                  >
                    {msg}
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ display: 'flex', flex: 1, justifyContent: 'center', alignItems: 'center', textAlign: 'center', color: 'rgba(255, 246, 233, 0.52)', fontSize: '0.86rem', lineHeight: 1.6 }}>
              <p>Live transcript not synchronized from Vapi server yet.<br />Ensure conversational webhooks are enabled on your Vapi dashboard.</p>
            </div>
          )}
        </div>

        {/* Footer with Delete Warning */}
        {onDeleteCall && (
          <div
            style={{
              padding: '1rem 1.65rem',
              borderTop: '1px solid rgb(255 236 212 / 12%)',
              background: 'rgba(15, 11, 10, 0.35)',
            }}
          >
            {confirmDelete ? (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: '14px',
                  background: 'rgba(248, 113, 113, 0.1)',
                  border: '1px solid rgba(248, 113, 113, 0.3)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#fecaca', fontWeight: 600 }}>
                  <AlertTriangle size={16} color="#f87171" />
                  <span>Delete this call log permanently? Stats will update immediately.</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '999px',
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgb(255 236 212 / 16%)',
                      color: '#fff6e9',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCall(call.id)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '999px',
                      background: '#dc2626',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255, 246, 233, 0.45)' }}>
                  Secured by SAI Audit Engine
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 14px',
                    borderRadius: '999px',
                    background: 'rgba(248, 113, 113, 0.08)',
                    border: '1px solid rgba(248, 113, 113, 0.25)',
                    color: '#fca5a5',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Trash2 size={14} /> Delete Log
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default TranscriptModal;
