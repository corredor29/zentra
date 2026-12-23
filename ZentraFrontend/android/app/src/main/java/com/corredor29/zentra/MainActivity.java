package com.corredor29.zentra;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.corredor29.zentra.capture.BankCapturePlugin;
import com.corredor29.zentra.storage.LocalStorePlugin;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(BankCapturePlugin.class);
        registerPlugin(LocalStorePlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
