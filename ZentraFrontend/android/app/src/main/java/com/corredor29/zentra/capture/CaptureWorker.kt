package com.corredor29.zentra.capture

import android.content.Context
import androidx.work.BackoffPolicy
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.time.Instant
import java.util.concurrent.TimeUnit

/** Entrega la cola al servidor. WorkManager lo reintenta con red, tras cerrar la app y tras reiniciar el teléfono. */
class CaptureWorker(context: Context, params: WorkerParameters) : Worker(context, params) {

    override fun doWork(): Result {
        val settings = CaptureSettings(applicationContext)
        val account = settings.account ?: return Result.success()
        val queue = CaptureQueue.get(applicationContext)

        for (notice in queue.pending()) {
            val status = try {
                send(account, notice)
            } catch (_: IOException) {
                return Result.retry()
            }

            when {
                status in 200..299 -> {
                    queue.markDelivered(notice.id)
                    settings.lastSentAt = System.currentTimeMillis()
                }
                status == HttpURLConnection.HTTP_UNAUTHORIZED -> {
                    // Los pagos siguen en la cola: al volver a iniciar sesión se envían con la llave nueva
                    settings.needsLogin = true
                    return Result.success()
                }
                // El servidor nunca aceptará este aviso; dejarlo bloquearía los siguientes
                status == HttpURLConnection.HTTP_BAD_REQUEST -> queue.markDelivered(notice.id)
                else -> return Result.retry()
            }
        }
        return Result.success()
    }

    private fun send(account: CaptureSettings.Account, notice: CapturedNotice): Int {
        val body = JSONObject()
            .put("deviceIdentifier", account.deviceIdentifier)
            .put("webhookSecretKey", account.secret)
            .put("androidPackageName", notice.bankPackage)
            .put("rawNotificationText", notice.text)
            .put("clientEventId", notice.id)
            .put("occurredAt", Instant.ofEpochMilli(notice.occurredAt).toString())

        val connection = URL("${account.apiBaseUrl}/api/transactions/webhook/mobile-notification").openConnection() as HttpURLConnection
        return try {
            connection.requestMethod = "POST"
            connection.connectTimeout = TIMEOUT_MS
            connection.readTimeout = TIMEOUT_MS
            connection.doOutput = true
            connection.setRequestProperty("Content-Type", "application/json")
            connection.outputStream.use { it.write(body.toString().toByteArray()) }
            connection.responseCode
        } finally {
            connection.disconnect()
        }
    }

    companion object {
        private const val TIMEOUT_MS = 20_000
        private const val WORK_NAME = "zentra-capture"

        fun enqueue(context: Context, restart: Boolean = false) {
            val work = OneTimeWorkRequestBuilder<CaptureWorker>()
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .setBackoffCriteria(BackoffPolicy.LINEAR, 30, TimeUnit.SECONDS)
                .build()
            // APPEND: un pago que llega durante un envío queda para la vuelta siguiente en vez de perderse
            val policy = if (restart) ExistingWorkPolicy.REPLACE else ExistingWorkPolicy.APPEND_OR_REPLACE
            WorkManager.getInstance(context).enqueueUniqueWork(WORK_NAME, policy, work)
        }
    }
}
