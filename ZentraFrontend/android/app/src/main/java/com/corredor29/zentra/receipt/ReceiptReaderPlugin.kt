package com.corredor29.zentra.receipt

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import androidx.activity.result.ActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.core.content.IntentCompat
import androidx.core.graphics.createBitmap
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.Text
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import kotlin.concurrent.thread

/** Lee el texto de un comprobante dentro del teléfono. La imagen no se copia ni se guarda. Contrato: src/shared/lib/receiptReader.ts. */
@CapacitorPlugin(name = "ReceiptReader")
class ReceiptReaderPlugin : Plugin() {
    private val picker = PickVisualMedia()
    private var shared: Uri? = null

    override fun load() = receive(activity.intent)

    override fun handleOnNewIntent(intent: Intent) {
        receive(intent)
        if (shared != null) notifyListeners("shared", JSObject())
    }

    private fun receive(intent: Intent?) {
        if (intent?.action != Intent.ACTION_SEND) return
        // Al reabrir la app desde "recientes", Android repite el último envío
        if (intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY == 0) {
            shared = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri::class.java)
        }
        activity.intent = Intent(Intent.ACTION_MAIN)
    }

    @PluginMethod
    fun pick(call: PluginCall) =
        startActivityForResult(call, picker.createIntent(context, PickVisualMediaRequest(PickVisualMedia.ImageOnly)), "picked")

    @ActivityCallback
    private fun picked(call: PluginCall?, result: ActivityResult) {
        if (call == null) return
        val uri = picker.parseResult(result.resultCode, result.data)
        if (uri == null) call.resolve(JSObject().put("lines", null)) else read(call, uri)
    }

    /** Comprobante recibido con "Compartir". Se entrega una sola vez. */
    @PluginMethod
    fun takeShared(call: PluginCall) {
        val uri = shared
        shared = null
        if (uri == null) call.resolve(JSObject().put("lines", null)) else read(call, uri)
    }

    private fun read(call: PluginCall, uri: Uri) {
        thread {
            try {
                val image = if (context.contentResolver.getType(uri) == "application/pdf") InputImage.fromBitmap(firstPage(uri), 0) else InputImage.fromFilePath(context, uri)
                val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
                recognizer.process(image)
                    .addOnSuccessListener { call.resolve(JSObject().put("lines", toLines(it))) }
                    .addOnFailureListener { call.reject("El lector de texto falló. Escríbelo a mano.") }
                    .addOnCompleteListener { recognizer.close() }
            } catch (e: Exception) {
                call.reject("No pudimos abrir el comprobante.", e)
            }
        }
    }

    private fun toLines(text: Text) = JSArray().apply {
        for (line in text.textBlocks.flatMap { it.lines }) {
            val box = line.boundingBox ?: continue
            put(JSObject().put("text", line.text).put("left", box.left).put("top", box.top).put("bottom", box.bottom))
        }
    }

    private fun firstPage(uri: Uri): Bitmap {
        val file = requireNotNull(context.contentResolver.openFileDescriptor(uri, "r"))
        return PdfRenderer(file).use { pdf ->
            pdf.openPage(0).use { page ->
                val scale = PDF_WIDTH / page.width.toFloat()
                createBitmap(PDF_WIDTH, (page.height * scale).toInt()).also {
                    it.eraseColor(Color.WHITE)
                    page.render(it, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                }
            }
        }
    }

    private companion object {
        const val PDF_WIDTH = 1440
    }
}
