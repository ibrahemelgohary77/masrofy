package __PACKAGE__;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.RemoteInput;

/** بيعمل الإشعار الثابت اللي فيه خانة كتابة (زي الرد في واتساب). */
final class QuickAddNotifier {
    static final String ACTION_REPLY = "masrofy.action.QUICK_ADD_REPLY";
    static final String KEY_TEXT_REPLY = "quick_add_text";
    private static final String CHANNEL_ID = "quick_add";
    private static final int NOTIFICATION_ID = 7301;

    private QuickAddNotifier() {}

    /** أي نص فيه رقم (عربي أو إنجليزي) نعتبره بداية مصروف صالحة. */
    static boolean looksLikeAmount(String text) {
        for (int i = 0; i < text.length(); i++) {
            if (Character.isDigit(text.charAt(i))) return true;
        }
        return false;
    }

    static void show(Context context, String status) {
        Context app = context.getApplicationContext();
        NotificationManager manager = (NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel =
                new NotificationChannel(CHANNEL_ID, "تسجيل سريع", NotificationManager.IMPORTANCE_LOW);
            channel.setShowBadge(false);
            channel.setDescription("إشعار ثابت لتسجيل المصروف من غير ما تفتح التطبيق");
            manager.createNotificationChannel(channel);
        }

        RemoteInput remoteInput = new RemoteInput.Builder(KEY_TEXT_REPLY)
            .setLabel("المبلغ والوصف، مثال: 50 أكل")
            .build();

        Intent replyIntent = new Intent(app, QuickAddReceiver.class).setAction(ACTION_REPLY);
        int replyFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            replyFlags |= PendingIntent.FLAG_MUTABLE; // لازم mutable عشان الرد يتحط جوه الـ Intent
        }
        PendingIntent replyPending = PendingIntent.getBroadcast(app, 0, replyIntent, replyFlags);

        NotificationCompat.Action replyAction = new NotificationCompat.Action.Builder(
            android.R.drawable.ic_menu_edit, "سجّل مصروف", replyPending)
            .addRemoteInput(remoteInput)
            .build();

        NotificationCompat.Builder builder = new NotificationCompat.Builder(app, CHANNEL_ID)
            .setSmallIcon(app.getApplicationInfo().icon)
            .setContentTitle("مصروفي")
            .setContentText(status != null ? status : "اكتب مصروفك هنا: المبلغ ثم الوصف")
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_STATUS)
            .addAction(replyAction);

        Intent launch = app.getPackageManager().getLaunchIntentForPackage(app.getPackageName());
        if (launch != null) {
            int openFlags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
            builder.setContentIntent(PendingIntent.getActivity(app, 1, launch, openFlags));
        }

        // نفس الـ ID: بيحدّث الإشعار ويوقّف دايرة التحميل اللي بتظهر بعد الرد
        manager.notify(NOTIFICATION_ID, builder.build());
    }

    static void cancel(Context context) {
        NotificationManager manager =
            (NotificationManager) context.getApplicationContext().getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null) manager.cancel(NOTIFICATION_ID);
    }
}
