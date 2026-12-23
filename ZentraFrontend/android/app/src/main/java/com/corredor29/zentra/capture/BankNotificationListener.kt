package com.corredor29.zentra.capture

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import java.security.MessageDigest

/** Android lo mantiene vivo aunque la app esté cerrada. Todo aviso que no sea de un banco configurado se descarta aquí mismo. */
class BankNotificationListener : NotificationListenerService() {

    override fun onListenerConnected() {
        // Recupera lo que llegó mientras el servicio estuvo detenido y sigue visible
        runCatching { activeNotifications }.getOrNull()?.forEach(::capture)
        CaptureWorker.enqueue(this)
    }

    override fun onNotificationPosted(notice: StatusBarNotification) = capture(notice)

    private fun capture(notice: StatusBarNotification) {
        val settings = CaptureSettings(this)
        if (!settings.isConfigured || notice.packageName !in settings.bankPackages) return
        if (notice.postTime < settings.activeSince) return
        if (notice.isOngoing || notice.notification.flags and Notification.FLAG_GROUP_SUMMARY != 0) return

        val text = textOf(notice.notification)
        if (text.isBlank()) return

        val occurredAt = notice.notification.`when`.takeIf { it > 0 } ?: notice.postTime
        val added = CaptureQueue.get(this).add(
            CapturedNotice(eventId(notice.key, occurredAt, text), notice.packageName, notice.key, text, occurredAt)
        )
        if (!added) return

        settings.lastCapturedAt = System.currentTimeMillis()
        CaptureWorker.enqueue(this)
    }

    private fun textOf(notification: Notification): String {
        val extras = notification.extras
        val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty().trim()
        val body = (extras.getCharSequence(Notification.EXTRA_BIG_TEXT) ?: extras.getCharSequence(Notification.EXTRA_TEXT))?.toString().orEmpty().trim()
        return listOf(title, body).filter { it.isNotEmpty() }.distinct().joinToString(". ").take(MAX_TEXT)
    }

    private fun eventId(key: String, occurredAt: Long, text: String): String =
        MessageDigest.getInstance("SHA-256").digest("$key|$occurredAt|$text".toByteArray()).joinToString("") { "%02x".format(it) }

    private companion object {
        const val MAX_TEXT = 1000
    }
}
