package com.corredor29.zentra.capture

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

data class CapturedNotice(val id: String, val bankPackage: String, val sourceKey: String, val text: String, val occurredAt: Long)

/**
 * Cola en disco: un pago sale de aquí solo cuando el servidor lo confirma.
 * Los ya enviados se recuerdan unos días, sin su texto, para no repetirlos cuando Android vuelve a entregar un aviso.
 */
class CaptureQueue private constructor(context: Context) : SQLiteOpenHelper(context, "capture-queue.db", null, 1) {

    override fun onCreate(db: SQLiteDatabase) = db.execSQL(
        """CREATE TABLE notices (
            id TEXT PRIMARY KEY,
            bank_package TEXT NOT NULL,
            source_key TEXT NOT NULL,
            text_hash INTEGER NOT NULL,
            encrypted_text TEXT,
            occurred_at INTEGER NOT NULL
        )"""
    )

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) = Unit

    /** Devuelve false si ya se conocía. */
    @Synchronized
    fun add(notice: CapturedNotice): Boolean {
        val db = writableDatabase
        db.delete("notices", "encrypted_text IS NULL AND occurred_at < ?", arrayOf((System.currentTimeMillis() - MEMORY_MS).toString()))

        // Un banco que actualiza el mismo aviso le cambia la hora, y con ella el id; el texto y el origen no cambian
        val repeated = db.rawQuery(
            "SELECT 1 FROM notices WHERE source_key = ? AND text_hash = ? AND ABS(occurred_at - ?) < $UPDATE_WINDOW_MS",
            arrayOf(notice.sourceKey, notice.text.hashCode().toString(), notice.occurredAt.toString())
        ).use { it.moveToFirst() }
        if (repeated) return false

        val row = ContentValues().apply {
            put("id", notice.id)
            put("bank_package", notice.bankPackage)
            put("source_key", notice.sourceKey)
            put("text_hash", notice.text.hashCode())
            put("encrypted_text", Vault.encrypt(notice.text))
            put("occurred_at", notice.occurredAt)
        }
        return db.insertWithOnConflict("notices", null, row, SQLiteDatabase.CONFLICT_IGNORE) != -1L
    }

    fun pending(): List<CapturedNotice> =
        readableDatabase.rawQuery(
            "SELECT id, bank_package, source_key, encrypted_text, occurred_at FROM notices WHERE encrypted_text IS NOT NULL ORDER BY occurred_at", null
        ).use { c ->
            buildList {
                while (c.moveToNext()) add(CapturedNotice(c.getString(0), c.getString(1), c.getString(2), Vault.decrypt(c.getString(3)), c.getLong(4)))
            }
        }

    fun pendingCount(): Int =
        readableDatabase.rawQuery("SELECT COUNT(*) FROM notices WHERE encrypted_text IS NOT NULL", null).use { it.moveToFirst(); it.getInt(0) }

    fun markDelivered(id: String) {
        writableDatabase.update("notices", ContentValues().apply { putNull("encrypted_text") }, "id = ?", arrayOf(id))
    }

    fun clear() {
        writableDatabase.delete("notices", null, null)
    }

    companion object {
        private const val MEMORY_MS = 7L * 24 * 60 * 60 * 1000
        private const val UPDATE_WINDOW_MS = 2L * 60 * 1000

        @Volatile private var instance: CaptureQueue? = null

        fun get(context: Context): CaptureQueue =
            instance ?: synchronized(this) { instance ?: CaptureQueue(context.applicationContext).also { instance = it } }
    }
}
