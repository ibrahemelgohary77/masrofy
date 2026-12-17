package __PACKAGE__;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

/** تخزين بسيط: هل الإشعار مفعّل، وطابور المصروفات اللي اتكتبت في الإشعار ولسه التطبيق ما استوردهاش. */
final class QuickAddStore {
    private static final String PREFS = "masrofy_quick_add";
    private static final String KEY_ENABLED = "enabled";
    private static final String KEY_PENDING = "pending";
    private static final int MAX_PENDING = 200;
    private static final Object LOCK = new Object();

    private QuickAddStore() {}

    private static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static boolean isEnabled(Context context) {
        return prefs(context).getBoolean(KEY_ENABLED, false);
    }

    static void setEnabled(Context context, boolean enabled) {
        prefs(context).edit().putBoolean(KEY_ENABLED, enabled).apply();
    }

    static void addPending(Context context, String text, long timestampMillis) {
        synchronized (LOCK) {
            try {
                JSONArray current = new JSONArray(prefs(context).getString(KEY_PENDING, "[]"));
                JSONObject entry = new JSONObject();
                entry.put("text", text);
                entry.put("ts", timestampMillis);
                current.put(entry);
                if (current.length() > MAX_PENDING) {
                    JSONArray trimmed = new JSONArray();
                    for (int i = current.length() - MAX_PENDING; i < current.length(); i++) {
                        trimmed.put(current.get(i));
                    }
                    current = trimmed;
                }
                prefs(context).edit().putString(KEY_PENDING, current.toString()).commit();
            } catch (Exception ignored) {
                // لو التخزين فشل مش هنوقّع الإشعار
            }
        }
    }

    /** بيرجّع الطابور كـ JSON ويفضّيه. */
    static String drainPending(Context context) {
        synchronized (LOCK) {
            String raw = prefs(context).getString(KEY_PENDING, "[]");
            prefs(context).edit().remove(KEY_PENDING).commit();
            return raw;
        }
    }
}
