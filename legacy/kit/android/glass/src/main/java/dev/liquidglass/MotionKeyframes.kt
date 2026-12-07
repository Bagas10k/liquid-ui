package dev.liquidglass

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlin.math.min

/** Host-owned track; milliseconds and dp for geometry. Native example supports hold, linear and smoothstep.
 * This is not a JSON-compatible implementation of the web spring timeline. */
data class GlassKey(val timeMs: Int, val value: Float, val easing: GlassKeyEasing = GlassKeyEasing.Smooth)
enum class GlassKeyEasing { Hold, Linear, Smooth }
class GlassTrack(keys: List<GlassKey>) {
    private val keys = keys.toList()
    init { require(this.keys.size >= 2 && this.keys.first().timeMs == 0 && this.keys.all { it.value.isFinite() } && this.keys.zipWithNext().all { (a,b) -> b.timeMs > a.timeMs }) }
    val durationMs: Int get() = keys.last().timeMs
    fun sample(timeMs: Float): Float {
        if (timeMs <= 0) return keys.first().value
        if (timeMs >= durationMs) return keys.last().value
        val j = keys.indexOfFirst { it.timeMs > timeMs }
        val a = keys[j-1]; val b = keys[j]
        val t = (timeMs-a.timeMs)/(b.timeMs-a.timeMs)
        val u = when (b.easing) { GlassKeyEasing.Hold -> 0f; GlassKeyEasing.Linear -> t; GlassKeyEasing.Smooth -> t*t*(3f-2f*t) }
        return a.value+(b.value-a.value)*u
    }
}

/** One playhead coordinates actual layout and shader tokens. Constrain parent and supply true backdrop.
 * For gesture-driven spring retargeting prefer MorphGlassSurface. */
@Composable
fun KeyframedGlassSurface(
    expanded: Boolean, width: GlassTrack, height: GlassTrack, radius: GlassTrack,
    highlight: GlassTrack, refraction: GlassTrack, offsetY: GlassTrack,
    modifier: Modifier = Modifier, backdrop: GlassBackdrop? = null,
    tokens: GlassTokens = GlassTokens.of(GlassVariant.Clear), dark: Boolean = false,
    reduceMotion: Boolean = false, forceOpaque: Boolean = false,
    content: @Composable BoxScope.() -> Unit
) {
    val duration = maxOf(width.durationMs, height.durationMs, radius.durationMs, highlight.durationMs, refraction.durationMs, offsetY.durationMs)
    val progress = remember { Animatable(if (expanded) 1f else 0f) }
    LaunchedEffect(expanded, duration, reduceMotion) {
        val target = if (expanded) 1f else 0f
        if (reduceMotion) progress.snapTo(target) else progress.animateTo(target, tween(durationMillis=(duration*kotlin.math.abs(target-progress.value)).toInt().coerceAtLeast(1), easing=LinearEasing))
    }
    val t = progress.value*duration
    val w = width.sample(t).coerceAtLeast(1f); val h = height.sample(t).coerceAtLeast(1f)
    GlassSurface(modifier=modifier.offset(y=offsetY.sample(t).dp).size(w.dp,h.dp), backdrop=backdrop,
        tokens=tokens.copy(radius=radius.sample(t).coerceIn(0f,min(160f,min(w,h)/2)), highlight=highlight.sample(t).coerceIn(0f,1f), refraction=refraction.sample(t).coerceIn(0f,40f)),
        dark=dark,forceOpaque=forceOpaque,content=content)
}
