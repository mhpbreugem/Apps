package io.github.mhpbreugem.twomonths;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Adds up how long each app was on the screen, for each of a few days. It is fed with what Android wrote down: an app came
 * to the front, an app left, the screen went off. A moment counts once, also when two apps share the screen: for the one
 * that came last.
 */
class Screen {
  /** the kinds of events, by the numbers of UsageEvents.Event */
  static final int ON = 1, AWAY = 2, GONE = 23, DARK = 16, LOCKED = 17, OFF = 26, START = 27;
  /** the first moment of each day, and the end of the last one */
  final long[] at;
  final Map<String, Long>[] day;
  private final LinkedHashMap<String, String> front = new LinkedHashMap<>();
  private long last;

  @SuppressWarnings("unchecked") Screen(long[] at) { this.at = at; day = new Map[at.length - 1]; for (int i = 0; i < day.length; i++) day[i] = new HashMap<>(); }

  void event(long t, int kind, String app, String page) {
    upTo(t); String k = app + "/" + page;
    if (kind == ON) { front.remove(k); front.put(k, app); }
    else if (kind == AWAY || kind == GONE) front.remove(k);
    else if (kind == DARK || kind == LOCKED || kind == OFF || kind == START) front.clear();
  }

  /** What is in front stays there until this moment. */
  void upTo(long t) {
    if (!front.isEmpty() && t > last) {
      String app = null; for (String a : front.values()) app = a;
      for (int i = 0; i < day.length; i++) { long n = Math.min(t, at[i + 1]) - Math.max(last, at[i]); if (n > 0) { Long o = day[i].get(app); day[i].put(app, (o == null ? 0 : o) + n); } }
    }
    last = Math.max(last, t);
  }
}
