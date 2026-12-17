package __PACKAGE__;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import androidx.core.app.RemoteInput;

/** بيستقبل اللي الشخص كتبه في الإشعار، ويخزّنه لحد ما التطبيق يفتح ويستورده. */
public class QuickAddReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !QuickAddNotifier.ACTION_REPLY.equals(intent.getAction())) return;
        if (!QuickAddStore.isEnabled(context)) {
            QuickAddNotifier.cancel(context);
            return;
        }

        Bundle results = RemoteInput.getResultsFromIntent(intent);
        CharSequence typed = results != null ? results.getCharSequence(QuickAddNotifier.KEY_TEXT_REPLY) : null;
        String text = typed == null ? "" : typed.toString().trim();

        if (text.isEmpty()) {
            QuickAddNotifier.show(context, null);
            return;
        }
        if (!QuickAddNotifier.looksLikeAmount(text)) {
            QuickAddNotifier.show(context, "اكتب المبلغ الأول. مثال: 50 أكل");
            return;
        }

        QuickAddStore.addPending(context, text, System.currentTimeMillis());
        QuickAddNotifier.show(context, "✓ اتسجّل: " + text + " — اكتب مصروف تاني");
    }
}
