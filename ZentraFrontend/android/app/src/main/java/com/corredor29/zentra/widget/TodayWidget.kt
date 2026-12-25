package com.corredor29.zentra.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews
import com.corredor29.zentra.MainActivity
import com.corredor29.zentra.R
import org.json.JSONArray
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import kotlin.math.abs

/** Lo que se puede gastar hoy, y un + para registrar un gasto. */
class TodayWidget : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) = manager.updateAppWidget(ids, views(context))

    companion object {
        private const val DAYS = "days"
        private const val SAVED_AT = "savedAt"
        private val SPANISH = Locale.forLanguageTag("es-CO")

        private fun prefs(context: Context) = context.getSharedPreferences("today_widget", Context.MODE_PRIVATE)

        fun save(context: Context, days: String) {
            prefs(context).edit().putString(DAYS, days).putLong(SAVED_AT, System.currentTimeMillis()).apply()
            AppWidgetManager.getInstance(context).updateAppWidget(ComponentName(context, TodayWidget::class.java), views(context))
        }

        private fun format(pattern: String, at: Date) = SimpleDateFormat(pattern, SPANISH).apply { timeZone = TimeZone.getTimeZone("America/Bogota") }.format(at)

        private fun views(context: Context): RemoteViews {
            val views = RemoteViews(context.packageName, R.layout.widget_today)
            val amount = amountOn(context, format("yyyy-MM-dd", Date()))
            if (amount == null) {
                views.setTextViewText(R.id.widget_label, context.getString(R.string.widget_label))
                views.setTextViewText(R.id.widget_amount, context.getString(R.string.widget_empty))
                views.setTextViewText(R.id.widget_updated, "")
            } else {
                views.setTextViewText(R.id.widget_label, context.getString(if (amount < 0) R.string.widget_label_over else R.string.widget_label))
                views.setTextViewText(R.id.widget_amount, "$ " + NumberFormat.getIntegerInstance(SPANISH).format(abs(amount)))
                views.setTextViewText(R.id.widget_updated, context.getString(R.string.widget_updated, format("d MMM, h:mm a", Date(prefs(context).getLong(SAVED_AT, 0)))))
            }
            views.setOnClickPendingIntent(R.id.widget_root, open(context, null))
            views.setOnClickPendingIntent(R.id.widget_add, open(context, "zentra://transactions/new"))
            return views
        }

        private fun amountOn(context: Context, day: String): Long? {
            val days = JSONArray(prefs(context).getString(DAYS, "[]"))
            for (i in 0 until days.length()) days.getJSONObject(i).let { if (it.getString("day") == day) return it.getLong("amount") }
            return null
        }

        private fun open(context: Context, link: String?): PendingIntent {
            val intent = Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            if (link == null) intent.setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER) else intent.setAction(Intent.ACTION_VIEW).setData(Uri.parse(link))
            return PendingIntent.getActivity(context, if (link == null) 0 else 1, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        }
    }
}
