package __PACKAGE__;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** جسر Capacitor بين التطبيق (JS) والإشعار. صلاحية الإشعارات بتتطلب من JS عن طريق LocalNotifications. */
@CapacitorPlugin(name = "QuickAdd")
public class QuickAddPlugin extends Plugin {

    @PluginMethod
    public void enable(PluginCall call) {
        QuickAddStore.setEnabled(getContext(), true);
        QuickAddNotifier.show(getContext(), null);
        call.resolve();
    }

    @PluginMethod
    public void disable(PluginCall call) {
        QuickAddStore.setEnabled(getContext(), false);
        QuickAddNotifier.cancel(getContext());
        call.resolve();
    }

    /** بيعيد عرض الإشعار لو الشخص مسحه (بنناديه كل ما التطبيق يفتح). */
    @PluginMethod
    public void refresh(PluginCall call) {
        if (QuickAddStore.isEnabled(getContext())) QuickAddNotifier.show(getContext(), null);
        call.resolve();
    }

    /** بيرجّع المصروفات اللي اتكتبت في الإشعار {entries:[{text, ts}]} ويفضّي الطابور. */
    @PluginMethod
    public void drain(PluginCall call) {
        JSObject result = new JSObject();
        try {
            result.put("entries", new JSArray(QuickAddStore.drainPending(getContext())));
        } catch (Exception e) {
            result.put("entries", new JSArray());
        }
        call.resolve(result);
    }
}
