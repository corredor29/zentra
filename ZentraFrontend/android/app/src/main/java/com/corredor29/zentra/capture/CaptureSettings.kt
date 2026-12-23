package com.corredor29.zentra.capture

import android.content.Context
import androidx.core.content.edit

/** Lo que el servicio necesita para trabajar con la app cerrada. Lo escribe la app al iniciar sesión. */
class CaptureSettings(context: Context) {
    private val prefs = context.getSharedPreferences("zentra-capture", Context.MODE_PRIVATE)

    data class Account(val apiBaseUrl: String, val deviceIdentifier: String, val secret: String)

    val account: Account?
        get() {
            val url = prefs.getString("apiBaseUrl", null) ?: return null
            val device = prefs.getString("deviceIdentifier", null) ?: return null
            val secret = prefs.getString("secret", null) ?: return null
            return runCatching { Account(url, device, Vault.decrypt(secret)) }.getOrNull()
        }

    val isConfigured: Boolean get() = prefs.contains("secret")
    val bankPackages: Set<String> get() = prefs.getStringSet("bankPackages", emptySet()).orEmpty()

    /** Los avisos anteriores a activar la captura pueden estar ya registrados a mano. */
    val activeSince: Long get() = prefs.getLong("activeSince", Long.MAX_VALUE)

    var lastCapturedAt: Long by LongPref("lastCapturedAt")
    var lastSentAt: Long by LongPref("lastSentAt")

    /** El servidor rechazó la llave: hay que volver a iniciar sesión. */
    var needsLogin: Boolean
        get() = prefs.getBoolean("needsLogin", false)
        set(value) = prefs.edit { putBoolean("needsLogin", value) }

    /** Dueño de los pagos en cola. Sobrevive al cierre de sesión para que la misma persona no los pierda. */
    val ownerId: String? get() = prefs.getString("ownerId", null)

    fun configure(ownerId: String, account: Account, packages: Set<String>) {
        val sameDevice = prefs.getString("deviceIdentifier", null) == account.deviceIdentifier
        prefs.edit {
            putString("ownerId", ownerId)
            putString("apiBaseUrl", account.apiBaseUrl)
            putString("deviceIdentifier", account.deviceIdentifier)
            putString("secret", Vault.encrypt(account.secret))
            putStringSet("bankPackages", packages)
            putBoolean("needsLogin", false)
            if (!sameDevice || !prefs.contains("activeSince")) putLong("activeSince", System.currentTimeMillis())
        }
    }

    fun stop() {
        val owner = ownerId
        prefs.edit {
            clear()
            putString("ownerId", owner)
        }
    }

    private inner class LongPref(private val name: String) {
        operator fun getValue(owner: Any?, property: kotlin.reflect.KProperty<*>): Long = prefs.getLong(name, 0L)
        operator fun setValue(owner: Any?, property: kotlin.reflect.KProperty<*>, value: Long) = prefs.edit { putLong(name, value) }
    }
}
