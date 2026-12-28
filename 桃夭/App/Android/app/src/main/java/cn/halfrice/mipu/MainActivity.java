package cn.halfrice.mipu;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.LinearLayout;
import android.view.Gravity;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;

/** Portrait offline shell. The packaged document is the only origin with access to the bridge. */
public final class MainActivity extends Activity {
    private static final String GAME = "https://appassets.androidplatform.net/game.html";
    private static final int PICK = 71, EXPORT = 72;
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private byte[] pending;
    private boolean backPending;

    @Override public void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff63311e);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        try {
            web = new WebView(this);
        } catch (RuntimeException ex) {
            explainFailure();
            return;
        }
        if (Build.VERSION.SDK_INT >= 33) registerBack();
        web.setBackgroundColor(0xfffff1d3);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setGeolocationEnabled(false);
        settings.setTextZoom(100);
        // Keep the same rabbit visible until the first game frame has painted.
        LinearLayout loading = new LinearLayout(this);
        loading.setBackgroundColor(0xfffff1ce);
        loading.setOrientation(LinearLayout.VERTICAL);
        loading.setGravity(Gravity.CENTER);
        loading.setClickable(true);
        ImageView bunny = new ImageView(this);
        bunny.setImageResource(R.drawable.taoyao);
        int edge = Math.round(136 * getResources().getDisplayMetrics().density);
        loading.addView(bunny,edge,edge);
        TextView caption = new TextView(this);
        caption.setText("半 两 米 铺");
        caption.setTextSize(22);
        caption.setGravity(Gravity.CENTER);
        caption.setTextColor(0xff843e23);
        caption.setTypeface(android.graphics.Typeface.SERIF,android.graphics.Typeface.BOLD);
        caption.setPadding(0,edge/10,0,0);
        loading.addView(caption);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                if (req.isForMainFrame() && GAME.equals(req.getUrl().toString()) && "GET".equals(req.getMethod())) {
                    try {
                        return new WebResourceResponse("text/html","UTF-8",200,"OK",
                            Collections.singletonMap("Cache-Control","no-store"),getAssets().open("game.html"));
                    } catch (IOException ignored) { }
                }
                return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",
                    Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                return !req.isForMainFrame() || !GAME.equals(req.getUrl().toString());
            }
            @Override public void onPageFinished(WebView v, String url) {
                if (!GAME.equals(url)) return;
                if (loading.getParent()!=null) {
                    v.postVisualStateCallback(1, new WebView.VisualStateCallback() {
                        @Override public void onComplete(long requestId) {
                            loading.animate().alpha(0f).setDuration(160)
                                .withEndAction(() -> frame.removeView(loading)).start();
                        }
                    });
                }
                v.evaluateJavascript("typeof window.mipuBack==='function' && document.getElementById('tabs').children.length===7",
                    result -> { if ("false".equals(result) && !isFinishing() && !isDestroyed()) explainFailure(); });
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (picker!=null || !GAME.equals(v.getUrl())) return false;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/plain","application/octet-stream"})
                    .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,false).putExtra(Intent.EXTRA_LOCAL_ONLY,true);
                picker=cb;
                try { startActivityForResult(intent,PICK); }
                catch (RuntimeException err) {
                    picker=null;
                    cb.onReceiveValue(null);
                    toast("无法打开文件，请检查系统文件管理器");
                }
                return true;
            }
        });
        web.addJavascriptInterface(new ExportBridge(),"MipuNative");
        frame.addView(web,new FrameLayout.LayoutParams(-1,-1));
        frame.addView(loading,new FrameLayout.LayoutParams(-1,-1));
        web.loadUrl(GAME);
    }

    private void explainFailure() {
        new AlertDialog.Builder(this).setTitle("米铺暂时没能开张")
            .setMessage("请检查并更新 Android 系统 WebView，更新后再打开游戏。已有存档会保留。")
            .setPositiveButton("知道了",(d, w) -> finish()).setCancelable(false).show();
    }

    private void toast(String msg) {
        Toast.makeText(getApplicationContext(),msg,Toast.LENGTH_SHORT).show();
    }

    private final class ExportBridge {
        // WebView 延迟落盘，快速结束进程时最后一笔可能丢失。
        // 只存本应用的固定槽位。接口在 WebView 的桥接线程运行。
        @JavascriptInterface public String readProgress() {
            return getSharedPreferences("mipu", MODE_PRIVATE).getString("progress", null);
        }

        @JavascriptInterface public boolean writeProgress(String value) {
            if (value == null || value.length() > 262144 || !value.startsWith("{")) return false;
            return getSharedPreferences("mipu", MODE_PRIVATE).edit().putString("progress", value).commit();
        }

        @JavascriptInterface public boolean picture(String name,String data,boolean send) {
            if (name==null || !name.matches("半两米铺-[一-鿿]{1,24}[.]png") ||
                data==null || data.length()>11200000 || !data.startsWith("data:image/png;base64,")) return false;
            runOnUiThread(()->{
                if (isDestroyed() || isFinishing() || !GAME.equals(web.getUrl())) return;
                new Thread(()->{
                    try {
                        byte[] bytes=Base64.decode(data.substring(data.indexOf(',')+1),Base64.DEFAULT);
                        if (bytes.length>8388608) throw new IOException();
                        android.graphics.BitmapFactory.Options info=new android.graphics.BitmapFactory.Options();
                        info.inJustDecodeBounds=true;
                        android.graphics.BitmapFactory.decodeByteArray(bytes,0,bytes.length,info);
                        if (!"image/png".equals(info.outMimeType) || info.outWidth<=0 || info.outHeight<=0 ||
                            info.outWidth>2048 || info.outHeight>2048) throw new IOException();
                        if (send) {
                            Uri uri=PictureProvider.stage(MainActivity.this,bytes);
                            Intent intent=new Intent(Intent.ACTION_SEND).setType("image/png")
                                .putExtra(Intent.EXTRA_STREAM,uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            intent.setClipData(android.content.ClipData.newRawUri(name,uri));
                            runOnUiThread(()->{
                                try { startActivity(Intent.createChooser(intent,"分享合照")); }
                                catch(RuntimeException e){toast("无法打开分享面板，请先保存照片");}
                            });
                        } else {
                            android.content.ContentValues values=new android.content.ContentValues();
                            values.put("_display_name",name);
                            values.put("mime_type","image/png");
                            values.put("relative_path","Pictures/半两米铺");
                            values.put("is_pending",1);
                            android.content.ContentResolver resolver=getContentResolver();
                            Uri dest=resolver.insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI,values);
                            if(dest==null)throw new IOException();
                            try {
                                try(OutputStream out=resolver.openOutputStream(dest)){
                                    if(out==null)throw new IOException();
                                    out.write(bytes);
                                }
                                values.clear();values.put("is_pending",0);
                                if(resolver.update(dest,values,null,null)!=1)throw new IOException();
                            } catch(IOException | RuntimeException ex) {
                                resolver.delete(dest,null,null);throw ex;
                            }
                            runOnUiThread(()->toast("已保存到相册 · 半两米铺"));
                        }
                    } catch(IOException | RuntimeException ex) {
                        runOnUiThread(()->toast("图片导出失败，请检查存储空间"));
                    }
                },"mipu-picture").start();
            });
            return true;
        }
        @JavascriptInterface public boolean share(String name, String data) {
            if (name==null || name.length()>96 || data==null || data.length()>11200000) return false;
            String mime, ext;
            if (data.startsWith("data:image/png;base64,")) { mime="image/png"; ext=".png"; }
            else if (data.startsWith("data:image/webp;base64,")) { mime="image/webp"; ext=".webp"; }
            else if (data.startsWith("data:application/json;base64,")) { mime="application/json"; ext=".json"; }
            else return false;
            if (!name.endsWith(ext) || !name.matches("[a-zA-Z0-9一-鿿·_-]+[.][a-z]+")) return false;
            final byte[] bytes;
            try { bytes=Base64.decode(data.substring(data.indexOf(',')+1),Base64.DEFAULT); }
            catch (IllegalArgumentException ex) { return false; }
            if (bytes.length==0 || bytes.length>(ext.equals(".json") ? 262144 : 8388608)) return false;
            runOnUiThread(() -> {
                if (pending!=null || isDestroyed() || isFinishing() || !GAME.equals(web.getUrl())) return;
                pending=bytes;
                Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(mime).putExtra(Intent.EXTRA_TITLE,name);
                try { startActivityForResult(intent,EXPORT); }
                catch (RuntimeException ex) {
                    pending=null;
                    toast("无法打开保存菜单，请检查系统文件管理器");
                }
            });
            return true;
        }
    }

    @Override protected void onActivityResult(int code,int result,Intent data) {
        super.onActivityResult(code,result,data);
        Uri uri=result==RESULT_OK && data!=null ? data.getData() : null;
        if (uri!=null && !"content".equals(uri.getScheme())) uri=null;
        if (code==PICK && picker!=null) {
            ValueCallback<Uri[]> cb=picker;
            picker=null;
            cb.onReceiveValue(uri==null ? null : new Uri[]{uri});
        }
        if (code==EXPORT) {
            final byte[] bytes=pending;
            pending=null;
            final Uri dest=uri;
            if (dest==null) return;
            if (bytes==null) { toast("游戏已重启，请重新导出"); return; }
            new Thread(() -> {
                try (OutputStream out=getContentResolver().openOutputStream(dest,"wt")) {
                    if (out==null) throw new IOException();
                    out.write(bytes);
                } catch (IOException | RuntimeException ex) {
                    runOnUiThread(() -> toast("保存失败，请检查剩余空间后重试"));
                    return;
                }
                runOnUiThread(() -> toast("文件已保存"));
            },"mipu-export").start();
        }
    }

    @android.annotation.TargetApi(33)
    private void registerBack() {
        getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
            android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,this::gameBack);
    }
    @Override public void onBackPressed() { gameBack(); }
    private void gameBack() {
        if (backPending || web==null) return;
        backPending=true;
        web.evaluateJavascript("!!(window.mipuBack && window.mipuBack())",handled -> {
            backPending=false;
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }

    @Override protected void onPause() {
        if (web!=null) {
            web.evaluateJavascript("window.dispatchEvent(new Event('mipupause'))",null);
            web.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (web!=null) {
            web.onResume();
            web.evaluateJavascript("window.dispatchEvent(new Event('mipuresume'))",null);
        }
    }
    @Override protected void onDestroy() {
        if (picker!=null) { picker.onReceiveValue(null); picker=null; }
        if (web!=null) {
            web.removeJavascriptInterface("MipuNative");
            ((FrameLayout)web.getParent()).removeView(web);
            web.destroy();
            web=null;
        }
        super.onDestroy();
    }
}
