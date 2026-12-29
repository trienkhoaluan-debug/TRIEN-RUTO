package vn.ninjavongam3d;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Display;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Khung app: mở game đóng gói sẵn trong APK, xin quyền mic, chạy ở tần số quét cao nhất. */
public class Main extends Activity {
  // Địa chỉ nội bộ https để WebView cho phép dùng mic; không có trang web nào ở đây.
  private static final String HOST = "appassets.androidplatform.net";
  private WebView web;
  private PermissionRequest waiting;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    Window w = getWindow();
    w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    WindowManager.LayoutParams lp = w.getAttributes();
    Display d = getWindowManager().getDefaultDisplay();
    Display.Mode best = d.getMode();
    for (Display.Mode m : d.getSupportedModes())
      if (m.getPhysicalWidth() == best.getPhysicalWidth() && m.getPhysicalHeight() == best.getPhysicalHeight() && m.getRefreshRate() > best.getRefreshRate()) best = m;
    lp.preferredDisplayModeId = best.getModeId();
    try { lp.getClass().getField("layoutInDisplayCutoutMode").setInt(lp, 1); } catch (Exception ignored) { }
    w.setAttributes(lp);

    web = new WebView(this);
    web.setBackgroundColor(0xFF170D0B);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        if (!HOST.equals(r.getUrl().getHost())) return null;
        try {
          if ("/index.html".equals(r.getUrl().getPath())) return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
          if ("/data.bin".equals(r.getUrl().getPath())) return new WebResourceResponse("application/octet-stream", null, getAssets().open("data.bin"));
        } catch (IOException ignored) { }
        return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith("https://" + HOST + "/"); }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onPermissionRequest(final PermissionRequest r) {
        boolean mic = false;
        for (String x : r.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) mic = true;
        if (!mic || !HOST.equals(r.getOrigin().getHost())) { r.deny(); return; }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) r.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE });
        else { waiting = r; requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, 1); }
      }
    });
    setContentView(web);
    web.loadUrl("https://" + HOST + "/index.html");
  }

  @Override public void onRequestPermissionsResult(int code, String[] p, int[] g) {
    if (waiting == null) return;
    if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) waiting.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE }); else {
      waiting.deny();
      // Đã bấm "Không hỏi lại": máy không hiện bảng xin quyền nữa, phải mở trang cài đặt của app
      if (!shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO))
        new AlertDialog.Builder(this).setTitle("Mic đang bị chặn").setMessage("Bấm Mở cài đặt, chọn Quyền > Micrô > Cho phép, rồi quay lại game và bấm Bật mic.").setNegativeButton("Để sau", null)
          .setPositiveButton("Mở cài đặt", new android.content.DialogInterface.OnClickListener() { @Override public void onClick(android.content.DialogInterface d, int w) { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null))); } }).show();
    }
    waiting = null;
  }

  @Override public void onWindowFocusChanged(boolean f) {
    super.onWindowFocusChanged(f);
    if (f) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  // Vuốt lùi: hỏi game trước, game bảo cho ra mới ẩn đi
  @Override public void onBackPressed() {
    web.evaluateJavascript("window.NVA_BACK?String(NVA_BACK()):'false'", new android.webkit.ValueCallback<String>() {
      @Override public void onReceiveValue(String v) { if (v == null || !v.contains("true")) moveTaskToBack(true); }
    });
  }
}
