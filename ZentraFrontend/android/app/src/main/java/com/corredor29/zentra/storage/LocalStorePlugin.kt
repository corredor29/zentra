package com.corredor29.zentra.storage

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import android.net.Uri
import android.util.Base64
import androidx.activity.result.ActivityResult
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.IOException

private class LocalStore(context: Context) : SQLiteOpenHelper(context, "zentra.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) =
        db.execSQL("CREATE TABLE records (collection TEXT NOT NULL, id TEXT NOT NULL, json TEXT NOT NULL, PRIMARY KEY (collection, id))")

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) = Unit
}

/** Datos de la app en SQLite y archivos de copia. El contrato está en src/local/storage.ts. */
@CapacitorPlugin(name = "LocalStore")
class LocalStorePlugin : Plugin() {
    private lateinit var store: LocalStore

    override fun load() {
        store = LocalStore(context.applicationContext)
    }

    override fun handleOnDestroy() = store.close()

    @PluginMethod
    fun load(call: PluginCall) = attempt(call, "No pudimos leer tus datos.") {
        val rows = JSArray()
        store.readableDatabase.rawQuery("SELECT collection, id, json FROM records", null).use { c ->
            while (c.moveToNext()) rows.put(JSObject().put("collection", c.getString(0)).put("id", c.getString(1)).put("json", c.getString(2)))
        }
        call.resolve(JSObject().put("rows", rows))
    }

    @PluginMethod
    fun write(call: PluginCall) = attempt(call, "No pudimos guardar el cambio. Revisa el espacio del teléfono.") {
        val changes = requireNotNull(call.getArray("changes"))
        val db = store.writableDatabase
        db.beginTransaction()
        try {
            for (i in 0 until changes.length()) {
                val change = changes.getJSONObject(i)
                val key = arrayOf(change.getString("collection"), change.getString("id"))
                if (change.isNull("json")) db.execSQL("DELETE FROM records WHERE collection = ? AND id = ?", key)
                else db.execSQL("INSERT OR REPLACE INTO records (collection, id, json) VALUES (?, ?, ?)", arrayOf(*key, change.getString("json")))
            }
            db.setTransactionSuccessful()
        } finally {
            db.endTransaction()
        }
        call.resolve()
    }

    // El destino se elige antes de generar la copia: Android limita a 1 MB lo que se guarda mientras el selector está abierto
    @PluginMethod
    fun pickBackupTarget(call: PluginCall) = pick(
        call, Intent(Intent.ACTION_CREATE_DOCUMENT).setType(call.getString("mime") ?: "application/json").putExtra(Intent.EXTRA_TITLE, call.getString("name")), "onTargetPicked"
    )

    @ActivityCallback
    private fun onTargetPicked(call: PluginCall?, result: ActivityResult) {
        val uri = pickedUri(call, result) ?: return
        call?.resolve(JSObject().put("uri", uri.toString()))
    }

    @PluginMethod
    fun writeBackup(call: PluginCall) = attempt(call, "No pudimos guardar el archivo.") {
        val uri = Uri.parse(requireNotNull(call.getString("uri")))
        val bytes = call.getString("base64")?.let { Base64.decode(it, Base64.DEFAULT) } ?: requireNotNull(call.getString("content")).toByteArray()
        val output = context.contentResolver.openOutputStream(uri, "wt") ?: throw IOException("Sin acceso al archivo")
        output.use { it.write(bytes) }
        call.resolve()
    }

    /** Algunos gestores de archivos no reconocen el tipo JSON: se muestran todos y la app valida el contenido. */
    @PluginMethod
    fun readBackup(call: PluginCall) = pick(call, Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), "onBackupPicked")

    @ActivityCallback
    private fun onBackupPicked(call: PluginCall?, result: ActivityResult) {
        val uri = pickedUri(call, result) ?: return
        if (call == null) return
        execute {
            attempt(call, "No pudimos leer el archivo.") {
                val input = context.contentResolver.openInputStream(uri) ?: throw IOException("Sin acceso al archivo")
                val bytes = input.use { it.readNBytesCompat(MAX_BACKUP_BYTES + 1) }
                if (bytes.size > MAX_BACKUP_BYTES) call.reject("Este archivo es demasiado grande para ser una copia de Zentra.")
                else call.resolve(JSObject().put("content", String(bytes)))
            }
        }
    }

    private fun java.io.InputStream.readNBytesCompat(limit: Int): ByteArray {
        val out = java.io.ByteArrayOutputStream()
        val buffer = ByteArray(64 * 1024)
        while (out.size() < limit) {
            val read = read(buffer)
            if (read < 0) break
            out.write(buffer, 0, read)
        }
        return out.toByteArray()
    }

    private fun pick(call: PluginCall, intent: Intent, callback: String) {
        try {
            startActivityForResult(call, intent.addCategory(Intent.CATEGORY_OPENABLE), callback)
        } catch (_: ActivityNotFoundException) {
            call.reject("Este teléfono no tiene un gestor de archivos.")
        }
    }

    private fun pickedUri(call: PluginCall?, result: ActivityResult): Uri? {
        val uri = result.data?.data?.takeIf { result.resultCode == Activity.RESULT_OK }
        if (uri == null) call?.reject("Cancelado", "CANCELLED")
        return uri
    }

    private fun attempt(call: PluginCall, message: String, work: () -> Unit) {
        try {
            work()
        } catch (e: Exception) {
            call.reject(message, e)
        }
    }

    private companion object {
        const val MAX_BACKUP_BYTES = 50 * 1024 * 1024
    }
}
