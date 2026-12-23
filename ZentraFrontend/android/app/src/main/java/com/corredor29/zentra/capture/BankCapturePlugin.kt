package com.corredor29.zentra.capture

import android.content.ActivityNotFoundException
import android.content.ComponentName
import android.content.Intent
import android.net.Uri
import android.os.PowerManager
import android.provider.Settings
import androidx.core.app.NotificationManagerCompat
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/** Puente entre la app web y la captura. El contrato está en src/shared/lib/bankCapture.ts. */
@CapacitorPlugin(name = "BankCapture")
class BankCapturePlugin : Plugin() {

    @PluginMethod
    fun configure(call: PluginCall) {
        val owner = call.getString("userId")
        val url = call.getString("apiBaseUrl")
        val device = call.getString("deviceIdentifier")
        val secret = call.getString("webhookSecretKey")
        val packages = call.getArray("bankPackages")?.toList<String>()
        if (owner == null || url == null || device == null || secret == null || packages == null) {
            call.reject("Faltan datos para activar la captura.")
            return
        }
        val settings = CaptureSettings(context)
        if (settings.ownerId != owner) CaptureQueue.get(context).clear()
        settings.configure(owner, CaptureSettings.Account(url, device, secret), packages.toSet())
        CaptureWorker.enqueue(context, restart = true)
        call.resolve()
    }

    @PluginMethod
    fun stop(call: PluginCall) {
        CaptureSettings(context).stop()
        call.resolve()
    }

    @PluginMethod
    fun getStatus(call: PluginCall) {
        val settings = CaptureSettings(context)
        val power = context.getSystemService(PowerManager::class.java)
        call.resolve(JSObject().apply {
            put("hasPermission", context.packageName in NotificationManagerCompat.getEnabledListenerPackages(context))
            put("unrestrictedBattery", power.isIgnoringBatteryOptimizations(context.packageName))
            put("configured", settings.isConfigured)
            put("needsLogin", settings.needsLogin)
            put("pending", CaptureQueue.get(context).pendingCount())
            put("lastCapturedAt", settings.lastCapturedAt)
            put("lastSentAt", settings.lastSentAt)
        })
    }

    @PluginMethod
    fun openPermissionSettings(call: PluginCall) {
        val component = ComponentName(context, BankNotificationListener::class.java).flattenToString()
        open(
            call,
            Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS).putExtra(Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME, component),
            Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)
        )
    }

    /** Ficha de la app: de ahí salen batería, inicio automático (HyperOS) y "permitir ajustes restringidos". */
    @PluginMethod
    fun openAppSettings(call: PluginCall) =
        open(call, Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", context.packageName, null)))

    private fun open(call: PluginCall, vararg options: Intent) {
        for (intent in options) {
            try {
                activity.startActivity(intent)
                call.resolve()
                return
            } catch (_: ActivityNotFoundException) {
                // No todos los fabricantes (ni Android 10) tienen la pantalla específica: se prueba la general
            }
        }
        call.reject("No pudimos abrir los ajustes del teléfono.")
    }
}
