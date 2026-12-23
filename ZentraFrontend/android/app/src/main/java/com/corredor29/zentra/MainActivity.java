package com.corredor29.zentra;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.corredor29.zentra.capture.BankCapturePlugin;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(BankCapturePlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
