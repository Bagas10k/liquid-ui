package dev.liquidglass

import android.graphics.Bitmap
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.CancellationException

/** Capture ONLY the registered background slot. The foreground slot is never recorded.
 * Call with enabled=false for secure/private screens; source is not persisted or transmitted.
 * Capture is throttled, not a live compositor; fast animations should use direct sources or opaque fallback.
 * minIntervalMs is a lower bound between captures, not a frame-rate guarantee.
 */
@Composable
fun GlassBackdropHost(
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    minIntervalMs: Long = 150L,
    background: @Composable BoxScope.() -> Unit,
    foreground: @Composable BoxScope.(GlassBackdrop?) -> Unit
) {
    require(minIntervalMs >= 50)
    val layer = rememberGraphicsLayer()
    var bounds by remember { mutableStateOf<Rect?>(null) }
    var captured by remember { mutableStateOf<GlassBackdrop?>(null) }
    // Draw callback and capture coroutine run on main. Plain mutable counters avoid draw invalidation loops.
    val revision = remember { longArrayOf(0L) }
    LaunchedEffect(enabled, minIntervalMs) {
        captured = null
        var seen = -1L
        if (!enabled) return@LaunchedEffect
        while (isActive) {
            delay(minIntervalMs)
            val b = bounds ?: continue
            val v = revision[0]
            if (v == 0L || v == seen || b.width <= 0 || b.height <= 0) continue
            // Never publish a stale frame after layout/redraw changed while readback was suspended.
            try {
                val bitmap = layer.toImageBitmap().asAndroidBitmap().copy(Bitmap.Config.ARGB_8888, false)
                if (bitmap != null && bounds == b && revision[0] == v) {
                    captured = GlassBackdrop(bitmap, b, v)
                    seen = v
                }
            } catch (e: CancellationException) { throw e }
            catch (_: Exception) { captured = null; seen = v }
        }
    }
    Box(modifier) {
        Box(Modifier.matchParentSize().onGloballyPositioned { val p = it.positionInRoot(); bounds = Rect(p.x,p.y,p.x+it.size.width,p.y+it.size.height) }
            .drawWithContent {
                if (enabled) {
                    layer.record { this@drawWithContent.drawContent() }
                    drawLayer(layer)
                    revision[0]++
                } else drawContent()
            }, content = background)
        val safeFrame = captured?.takeIf { enabled && it.boundsInRoot == bounds }
        foreground(safeFrame)
    }
}
