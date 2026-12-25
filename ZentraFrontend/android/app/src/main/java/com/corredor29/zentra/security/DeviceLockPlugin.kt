package com.corredor29.zentra.security

import android.view.WindowManager
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_WEAK
import androidx.biometric.BiometricManager.Authenticators.DEVICE_CREDENTIAL
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/** Huella, rostro o la clave del teléfono. El contrato está en src/shared/lib/deviceLock.ts. */
@CapacitorPlugin(name = "DeviceLock")
class DeviceLockPlugin : Plugin() {

    @PluginMethod
    fun isAvailable(call: PluginCall) {
        val status = BiometricManager.from(context).canAuthenticate(METHODS)
        call.resolve(JSObject().put("available", status == BiometricManager.BIOMETRIC_SUCCESS))
    }

    @PluginMethod
    fun authenticate(call: PluginCall) {
        val prompt = BiometricPrompt.PromptInfo.Builder().setTitle(call.getString("title") ?: "Abrir Zentra").setAllowedAuthenticators(METHODS).build()
        activity.runOnUiThread {
            BiometricPrompt(activity, ContextCompat.getMainExecutor(context), object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) = call.resolve(JSObject().put("ok", true))
                override fun onAuthenticationError(code: Int, message: CharSequence) = call.resolve(JSObject().put("ok", false))
            }).authenticate(prompt)
        }
    }

    /** Oculta el contenido en Recientes y bloquea las capturas de pantalla. */
    @PluginMethod
    fun setPrivate(call: PluginCall) {
        val on = call.getBoolean("on") ?: false
        activity.runOnUiThread {
            if (on) activity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
            else activity.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
            call.resolve()
        }
    }

    private companion object {
        const val METHODS = BIOMETRIC_WEAK or DEVICE_CREDENTIAL
    }
}
