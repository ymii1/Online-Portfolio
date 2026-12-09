import { useCallback, useEffect, useRef, useState } from 'react';

interface UseTypewriterOptions {
  text: string;
  speedMs?: number;
  reducedMotion?: boolean;
  onChar?: () => void;
}

export function useTypewriter({
  text,
  speedMs = 20,
  reducedMotion = false,
  onChar,
}: UseTypewriterOptions) {
  const [displayed, setDisplayed] = useState<string>(reducedMotion ? text : '');
  const [isTyping, setIsTyping] = useState<boolean>(!reducedMotion && text.length > 0);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearTimer();

    if (!text) {
      setDisplayed('');
      setIsTyping(false);
      return;
    }

    if (reducedMotion) {
      setDisplayed(text);
      setIsTyping(false);
      return;
    }

    let idx = 0;
    setDisplayed('');
    setIsTyping(true);

    timerRef.current = window.setInterval(() => {
      idx += 1;
      const char = text[idx - 1];
      setDisplayed(text.slice(0, idx));
      if (char && char !== ' ') {
        onChar?.();
      }
      if (idx >= text.length) {
        clearTimer();
        setIsTyping(false);
      }
    }, speedMs);

    return clearTimer;
  }, [text, speedMs, reducedMotion, onChar, clearTimer]);

  const skip = useCallback(() => {
    clearTimer();
    setDisplayed(text);
    setIsTyping(false);
  }, [text, clearTimer]);

  return {
    displayed,
    isTyping,
    skip,
  };
}
