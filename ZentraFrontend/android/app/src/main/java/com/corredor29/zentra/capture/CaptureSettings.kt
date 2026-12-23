package com.corredor29.zentra.capture

import android.content.Context
import androidx.core.content.edit

/** Lo que el servicio necesita para trabajar con la app cerrada. Lo escribe la app al abrirse. */
class CaptureSettings(context: Context) {
    private val prefs = context.getSharedPreferences("zentra-capture", Context.MODE_PRIVATE)

    val bankPackages: Set<String> get() = prefs.getStringSet("bankPackages", emptySet()).orEmpty()

    /** Los avisos anteriores a instalar la app pueden estar ya registrados a mano. */
    val activeSince: Long get() = prefs.getLong("activeSince", Long.MAX_VALUE)

    var lastCapturedAt: Long
        get() = prefs.getLong("lastCapturedAt", 0L)
        set(value) = prefs.edit { putLong("lastCapturedAt", value) }

    fun configure(packages: Set<String>) = prefs.edit {
        putStringSet("bankPackages", packages)
        if (!prefs.contains("activeSince")) putLong("activeSince", System.currentTimeMillis())
    }
}
