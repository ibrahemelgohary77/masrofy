package __PACKAGE__;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** بيرجّع الإشعار بعد إعادة تشغيل التليفون أو تحديث التطبيق. */
public class QuickAddBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            if (QuickAddStore.isEnabled(context)) QuickAddNotifier.show(context, null);
        }
    }
}
