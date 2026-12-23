package com.corredor29.zentra.capture

import android.content.ActivityNotFoundException
import android.content.ComponentName
import android.content.Intent
import android.net.Uri
import android.os.PowerManager
import android.provider.Settings
import androidx.core.app.NotificationManagerCompat
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/** Puente entre la app web y la captura. El contrato está en src/shared/lib/bankCapture.ts. */
@CapacitorPlugin(name = "BankCapture")
class BankCapturePlugin : Plugin() {

    override fun load() {
        onCaptured = { notifyListeners("captured", JSObject()) }
    }

    override fun handleOnDestroy() {
        onCaptured = null
    }

    @PluginMethod
    fun configure(call: PluginCall) {
        val packages = call.getArray("bankPackages")?.toList<String>()
        if (packages == null) {
            call.reject("Faltan los bancos.")
            return
        }
        CaptureSettings(context).configure(packages.toSet())
        call.resolve()
    }

    @PluginMethod
    fun pending(call: PluginCall) {
        val notices = JSArray()
        for (notice in CaptureQueue.get(context).pending()) {
            notices.put(JSObject().put("id", notice.id).put("bankPackage", notice.bankPackage).put("text", notice.text).put("occurredAt", notice.occurredAt))
        }
        call.resolve(JSObject().put("notices", notices))
    }

    @PluginMethod
    fun markDelivered(call: PluginCall) {
        call.getString("id")?.let { CaptureQueue.get(context).markDelivered(it) }
        call.resolve()
    }

    @PluginMethod
    fun getStatus(call: PluginCall) {
        val power = context.getSystemService(PowerManager::class.java)
        call.resolve(JSObject().apply {
            put("hasPermission", context.packageName in NotificationManagerCompat.getEnabledListenerPackages(context))
            put("unrestrictedBattery", power.isIgnoringBatteryOptimizations(context.packageName))
            put("lastCapturedAt", CaptureSettings(context).lastCapturedAt)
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

    companion object {
        /** Avisa a la app cuando está abierta; cerrada, lee la cola al volver. */
        @Volatile var onCaptured: (() -> Unit)? = null
    }
}
