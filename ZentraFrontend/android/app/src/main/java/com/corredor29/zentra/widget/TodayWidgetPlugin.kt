package com.corredor29.zentra.widget

import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/** Recibe de la app lo que muestra el widget. El contrato está en src/shared/lib/todayWidget.ts. */
@CapacitorPlugin(name = "TodayWidget")
class TodayWidgetPlugin : Plugin() {
    @PluginMethod
    fun update(call: PluginCall) {
        TodayWidget.save(context, call.getArray("days").toString())
        call.resolve()
    }
}
