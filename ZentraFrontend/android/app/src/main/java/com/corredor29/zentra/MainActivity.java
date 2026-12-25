package com.corredor29.zentra;

import android.content.Intent;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.corredor29.zentra.capture.BankCapturePlugin;
import com.corredor29.zentra.receipt.ReceiptReaderPlugin;
import com.corredor29.zentra.security.DeviceLockPlugin;
import com.corredor29.zentra.storage.LocalStorePlugin;
import com.corredor29.zentra.widget.TodayWidgetPlugin;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(BankCapturePlugin.class);
        registerPlugin(LocalStorePlugin.class);
        registerPlugin(ReceiptReaderPlugin.class);
        registerPlugin(DeviceLockPlugin.class);
        registerPlugin(TodayWidgetPlugin.class);
        // Al volver desde Recientes, Android repite el último intent: el widget o el comprobante ya se atendieron
        if ((getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) setIntent(new Intent(Intent.ACTION_MAIN));
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
