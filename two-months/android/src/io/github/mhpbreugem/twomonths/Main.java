package io.github.mhpbreugem.twomonths;

import android.Manifest;
import android.app.Activity;
import android.app.AppOpsManager;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentUris;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.res.Configuration;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Bundle;
import android.provider.CalendarContract;
import android.provider.Settings;
import android.view.View;
import android.view.ViewTreeObserver;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ValueCallback;
import android.widget.FrameLayout;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Two months on the phone. It shows the page from GitHub and lets that page, and no other, read the calendar.
 * The calendar is only read. Nothing in this app sends anything anywhere: the page saves the plan, as it does in Chrome.
 * Screen time: the hours of each app are added up on the phone, for the week that runs, and stay there.
 */
public class Main extends Activity {
  static final String PAGE = "https://mhpbreugem.github.io/Apps/two-months/";
  WebView web; FrameLayout box;
  /** true while the page above is the one on screen. Every call from the page is answered only then. */
  volatile boolean ours;
  /** the GitHub link that Chrome handed over, kept in memory only */
  volatile String key = "";

  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    box = new FrameLayout(this); web = new WebView(this); box.addView(web, new FrameLayout.LayoutParams(-1, -1)); setContentView(box);
    web.setBackgroundColor(getColor(R.color.paper)); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setVerticalScrollBarEnabled(false);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setSupportZoom(false);
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient() {
      @Override public void onPageStarted(WebView v, String url, android.graphics.Bitmap icon) { ours = mine(url); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return elsewhere(Uri.parse(url)); }
      /* the first start without a connection. Later the page comes from its own store */
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) v.loadDataWithBaseURL(null, NO_NET.replace("BG", dark() ? "#1B1E25" : "#ECE8DF").replace("FG", dark() ? "#ECE8DF" : "#343948"), "text/html", "utf-8", null); }
    });
    web.addJavascriptInterface(new Bridge(), "Android");
    /* the keyboard takes room away from the page, also while the navigation bar is hidden */
    box.getViewTreeObserver().addOnGlobalLayoutListener(new ViewTreeObserver.OnGlobalLayoutListener() {
      @Override public void onGlobalLayout() {
        Rect r = new Rect(); box.getWindowVisibleDisplayFrame(r); int[] at = new int[2]; box.getLocationOnScreen(at);
        int pad = at[1] + box.getHeight() - r.bottom; if (pad < 100 * getResources().getDisplayMetrics().density) pad = 0;
        if (box.getPaddingBottom() != pad) box.setPadding(0, 0, 0, pad);
      }
    });
    bars(getColor(R.color.paper), dark()); take(getIntent()); web.loadUrl(PAGE);
  }

  static final String NO_NET = "<meta name=viewport content='width=device-width'><body style='background:BG;color:FG;font:17px sans-serif;display:grid;place-content:center;height:90vh;text-align:center'><p>No connection.</p><p><a style='color:FG;font-weight:600' href='" + PAGE + "'>Try again</a></p>";

  static boolean mine(String url) { return url != null && url.startsWith(PAGE); }

  /** Another address opens in the browser, never in here. */
  boolean elsewhere(Uri u) {
    if (mine(u.toString())) return false;
    if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (Exception e) { /* no browser */ }
    return true;
  }

  /** Chrome hands over the GitHub link: twomonths://link with two texts. The page offers it, one tap there uses it. */
  boolean take(Intent i) {
    if (i == null || i.getData() == null || !"twomonths".equals(i.getData().getScheme())) return false;
    String k = i.getStringExtra("key"), r = i.getStringExtra("repo"); i.removeExtra("key"); setIntent(new Intent(Intent.ACTION_MAIN));
    if (k == null || !k.matches("[A-Za-z0-9_]{20,255}") || (r != null && !r.isEmpty() && !r.matches("[\\w.-]+/[\\w.-]+"))) return false;
    try { key = new JSONObject().put("t", k).put("r", r == null ? "" : r).toString(); } catch (Exception e) { return false; }
    return true;
  }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (take(i)) web.loadUrl(PAGE); }
  @Override protected void onResume() { super.onResume(); web.onResume(); js("window.TWO&&TWO.resume()"); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onDestroy() { box.removeAllViews(); web.destroy(); super.onDestroy(); }
  @Override public void onWindowFocusChanged(boolean on) { super.onWindowFocusChanged(on); if (on) flags(); }

  /** Back closes the popup. With no popup open the app goes to the background and keeps its place. */
  @Override public void onBackPressed() {
    web.evaluateJavascript("window.TWO?TWO.back():0", new ValueCallback<String>() { @Override public void onReceiveValue(String v) { if (!"1".equals(v)) moveTaskToBack(true); } });
  }

  void js(String s) { if (ours) web.evaluateJavascript(s, null); }
  boolean dark() { return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES; }
  boolean may() { return checkSelfPermission(Manifest.permission.READ_CALENDAR) == PackageManager.PERMISSION_GRANTED; }

  boolean night;
  /** The status bar takes the colour of the page. It stands beside the camera, so it costs no room. The navigation bar is hidden. */
  void bars(int c, boolean dk) { night = dk; getWindow().setStatusBarColor(c); getWindow().setNavigationBarColor(c); box.setBackgroundColor(c); web.setBackgroundColor(c); flags(); }
  void flags() { getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | (night ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 0x10)); }

  @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
    /* after a second no, Android does not ask any more. The next tap then opens the settings of the app */
    if (!may() && !shouldShowRequestPermissionRationale(Manifest.permission.READ_CALENDAR)) getPreferences(0).edit().putBoolean("no", true).apply();
    js("window.TWO&&TWO.resume()");
  }

  /** What the page can ask for. */
  class Bridge {
    @JavascriptInterface public String calState() { return !ours ? "" : may() ? "ok" : "ask"; }

    @JavascriptInterface public void calAsk() {
      if (ours) runOnUiThread(new Runnable() { @Override public void run() {
        if (may()) js("window.TWO&&TWO.resume()");
        else if (getPreferences(0).getBoolean("no", false)) { getPreferences(0).edit().remove("no").apply(); startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null))); }
        else requestPermissions(new String[] { Manifest.permission.READ_CALENDAR }, 1);
      } });
    }

    /** The calendars on this phone: i number, n name, o account, y kind of account. */
    @JavascriptInterface public String calendars() {
      JSONArray a = new JSONArray(); if (!ours || !may()) return a.toString();
      String[] f = { CalendarContract.Calendars._ID, CalendarContract.Calendars.CALENDAR_DISPLAY_NAME, CalendarContract.Calendars.ACCOUNT_NAME, CalendarContract.Calendars.ACCOUNT_TYPE };
      try (Cursor c = getContentResolver().query(CalendarContract.Calendars.CONTENT_URI, f, null, null, CalendarContract.Calendars._ID)) {
        while (c != null && c.moveToNext()) a.put(new JSONObject().put("i", c.getLong(0)).put("n", text(c, 1)).put("o", text(c, 2)).put("y", text(c, 3)));
      } catch (Exception e) { /* the list stays as it is */ }
      return a.toString();
    }

    /** The events between two moments: i event, c calendar, t title, a start, b end, d whole day, s my answer (2 declined), x state (2 cancelled), v shown as (1 free), l the place, w whether a link to an online meeting is in it. The text of an event is only searched for that link and never handed over. */
    @JavascriptInterface public String events(double from, double to) {
      JSONArray a = new JSONArray(); if (!ours || !may()) return a.toString();
      long now = System.currentTimeMillis(), day = 86400000L, lo = Math.max((long) from, now - 14 * day), hi = Math.min((long) to, now + 100 * day);
      Uri.Builder u = CalendarContract.Instances.CONTENT_URI.buildUpon(); ContentUris.appendId(u, lo); ContentUris.appendId(u, hi);
      String[] f = { CalendarContract.Instances.EVENT_ID, CalendarContract.Instances.CALENDAR_ID, CalendarContract.Instances.TITLE, CalendarContract.Instances.BEGIN, CalendarContract.Instances.END, CalendarContract.Instances.ALL_DAY, CalendarContract.Instances.SELF_ATTENDEE_STATUS, CalendarContract.Instances.STATUS, CalendarContract.Instances.AVAILABILITY, CalendarContract.Instances.EVENT_LOCATION, CalendarContract.Instances.DESCRIPTION };
      try (Cursor c = getContentResolver().query(u.build(), f, null, null, CalendarContract.Instances.BEGIN)) {
        while (c != null && c.moveToNext() && a.length() < 1000)
          a.put(new JSONObject().put("i", c.getLong(0)).put("c", c.getLong(1)).put("t", text(c, 2)).put("a", c.getLong(3)).put("b", c.getLong(4)).put("d", c.getInt(5)).put("s", c.getInt(6)).put("x", c.isNull(7) ? 1 : c.getInt(7)).put("v", c.getInt(8)).put("l", text(c, 9)).put("w", online(c, 9, 10)));
      } catch (Exception e) { /* nothing to ask about */ }
      return a.toString();
    }

    /** Screen time: "ok", or "ask" as long as he did not allow it. */
    @JavascriptInterface public String useState() { return !ours ? "" : shared(false) || mayUse() ? "ok" : "ask"; }

    /** Opens the list of Android in which he allows it, or what Android shows about this app. */
    @JavascriptInterface public void useOpen(final boolean info) {
      if (ours) runOnUiThread(new Runnable() { @Override public void run() {
        Uri me = Uri.fromParts("package", getPackageName(), null);
        Intent[] l = info ? new Intent[] { new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, me) } : new Intent[] { new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS, me), new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS), new Intent(Settings.ACTION_SETTINGS) };
        for (Intent i : l) try { startActivity(i); return; } catch (Exception e) { /* the next one */ }
      } });
    }

    /** The screen time of each app between the first and the last of these moments, which are the starts of days. The answer goes to TWO.use. */
    @JavascriptInterface public void useAsk(final String days) {
      if (!ours || adding) return; adding = true;
      new Thread(new Runnable() { @Override public void run() {
        String s = null;
        try { Bundle b = shared(true) ? friend("week", null) : null; if (b != null) s = b.getString("week"); if (s == null && mayUse()) s = week(days); } catch (Exception e) { /* the page keeps what it had */ }
        adding = false; final String o = s; if (o != null) runOnUiThread(new Runnable() { @Override public void run() { js("window.TWO&&TWO.use&&TWO.use(" + o + ")"); } });
      } }).start();
    }

    /** The limit and the apps that do not count, chosen on the page, for One Hand 24 as well. */
    @JavascriptInterface public void useSet(final String s) { if (ours && s != null && s.length() < 100000) new Thread(new Runnable() { @Override public void run() { friend("set", s); } }).start(); }

    /** Lets the page know what this version can do: 11 reads events that are still to come, 12 tells where they are, 13 knows the screen time, 14 shares it with One Hand 24. */
    @JavascriptInterface public int ver() { return 14; }
    @JavascriptInterface public boolean dark() { return Main.this.dark(); }
    @JavascriptInterface public String key() { return ours ? key : ""; }

    @JavascriptInterface public void bars(final String colour, final boolean dk) {
      if (ours) runOnUiThread(new Runnable() { @Override public void run() { try { Main.this.bars(Color.parseColor(colour), dk); } catch (Exception e) { /* keeps its colour */ } } });
    }

    @JavascriptInterface public void copy(final String s) { if (ours) runOnUiThread(new Runnable() { @Override public void run() { clip().setPrimaryClip(ClipData.newPlainText("Two months", s)); } }); }

    @JavascriptInterface public String paste() {
      if (!ours) return "";
      final String[] o = { "" }; final java.util.concurrent.CountDownLatch l = new java.util.concurrent.CountDownLatch(1);
      runOnUiThread(new Runnable() { @Override public void run() { try { ClipData d = clip().getPrimaryClip(); if (d != null && d.getItemCount() > 0) o[0] = String.valueOf(d.getItemAt(0).coerceToText(Main.this)); } catch (Exception e) { /* empty */ } l.countDown(); } });
      try { l.await(2, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException e) { /* empty */ }
      return o[0];
    }

    /** The question for Claude is on the clipboard already; this opens the app. */
    @JavascriptInterface public void claude(String s) {
      if (!ours) return; copy(s);
      runOnUiThread(new Runnable() { @Override public void run() { Intent i = getPackageManager().getLaunchIntentForPackage("com.anthropic.claude"); if (i != null) startActivity(i); } });
    }
  }

  volatile boolean adding;
  /** One Hand 24, the clock of the same person, may have added up the screen time already. Then it need not be allowed here too. */
  Bundle friend(String what, String arg) { try { return getContentResolver().call(Uri.parse("content://nl.onehand.clock.screen"), what, arg, null); } catch (Exception e) { return null; } }
  volatile long askedAt; volatile boolean has;
  boolean shared(boolean now) { long t = android.os.SystemClock.elapsedRealtime(); if (now || askedAt == 0 || t - askedAt > 5000) { Bundle b = friend("may", null); has = b != null && b.getBoolean("may"); askedAt = t; } return has; }
  boolean mayUse() { try { return ((AppOpsManager) getSystemService(Context.APP_OPS_SERVICE)).checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, android.os.Process.myUid(), getPackageName()) == AppOpsManager.MODE_ALLOWED; } catch (Exception e) { return false; } }

  /** A day that is over is added up once and kept until the week is over, because Android forgets its notes after some days. w first moment, apps: p app, n name, s seconds, h 1 for the home screen and the system. */
  String week(String days) throws Exception {
    String[] q = days.split(","); if (q.length < 2 || q.length > 9) return null;
    long[] at = new long[q.length]; for (int i = 0; i < q.length; i++) { at[i] = Long.parseLong(q[i].trim()); if (i > 0 && (at[i] <= at[i - 1] || at[i] - at[i - 1] > 100000000L)) return null; }
    long now = System.currentTimeMillis(); SharedPreferences box = getSharedPreferences("screen", 0); SharedPreferences.Editor w = box.edit();
    for (String k : box.getAll().keySet()) if (Long.parseLong(k) < at[0]) w.remove(k);
    JSONObject[] had = new JSONObject[at.length - 1]; int from = -1;
    for (int i = 0; i < had.length && at[i] <= now; i++) { had[i] = new JSONObject(box.getString("" + at[i], "{}")); if (from < 0 && !had[i].has("")) from = i; }
    Map<String, Long> sum = new HashMap<>();
    if (from >= 0) {
      Screen s = new Screen(at); UsageEvents l = ((UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE)).queryEvents(at[from] - 4 * 3600000L, now); UsageEvents.Event e = new UsageEvents.Event();
      while (l != null && l.hasNextEvent()) { l.getNextEvent(e); s.event(e.getTimeStamp(), e.getEventType(), e.getPackageName(), e.getClassName()); }
      s.upTo(now);
      for (int i = from; i < had.length && at[i] <= now; i++) {
        if (had[i].has("")) continue;
        for (Map.Entry<String, Long> a : s.day[i].entrySet()) had[i].put(a.getKey(), Math.max(had[i].optLong(a.getKey()), a.getValue() / 1000));
        if (now >= at[i + 1]) had[i].put("", 1); w.putString("" + at[i], had[i].toString());
      }
    }
    w.apply();
    for (JSONObject d : had) if (d != null) for (Iterator<String> i = d.keys(); i.hasNext();) { String k = i.next(); if (!k.isEmpty()) sum.put(k, (sum.containsKey(k) ? sum.get(k) : 0) + d.getLong(k)); }
    ResolveInfo h = getPackageManager().resolveActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), PackageManager.MATCH_DEFAULT_ONLY); String home = h == null || h.activityInfo == null ? "" : h.activityInfo.packageName;
    JSONArray o = new JSONArray();
    for (Map.Entry<String, Long> a : sum.entrySet()) if (a.getValue() > 0) { String p = a.getKey(); o.put(new JSONObject().put("p", p).put("n", label(p)).put("s", a.getValue()).put("h", p.equals(home) || p.equals("com.android.systemui") || p.equals("android") || p.equals("com.sec.android.app.launcher") ? 1 : 0)); }
    return new JSONObject().put("w", at[0]).put("apps", o).toString();
  }
  String label(String p) { try { return String.valueOf(getPackageManager().getApplicationLabel(getPackageManager().getApplicationInfo(p, 0))); } catch (Exception e) { return p.substring(p.lastIndexOf('.') + 1); } }

  ClipboardManager clip() { return (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE); }
  /** What an invitation to an online meeting holds. */
  static final java.util.regex.Pattern LINK = java.util.regex.Pattern.compile("teams\\.(microsoft|live|cloud)|microsoft teams|zoom\\.(us|com)|meet\\.google|google meet|webex|whereby|meet\\.jit|skype", java.util.regex.Pattern.CASE_INSENSITIVE);
  static int online(Cursor c, int i, int j) { String s = c.getString(i), t = c.getString(j); return LINK.matcher((s == null ? "" : s) + " " + (t == null ? "" : t)).find() ? 1 : 0; }
  static String text(Cursor c, int i) { String s = c.getString(i); return s == null ? "" : s.length() > 200 ? s.substring(0, 200) : s; }
}
