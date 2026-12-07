package dev.liquidglass

import android.graphics.Bitmap
import android.os.Build
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.TextButton
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.unit.dp

/** The bitmap must depict ONLY the scene beneath the glass. Bounds are root physical pixels.
 * Replace the frame when content moves. Never recycle a bitmap while referenced by the UI. */
data class GlassBackdrop(val bitmap: Bitmap, val boundsInRoot: Rect, val revision: Long = 0)
enum class GlassVariant { Clear, Regular, Opaque }
data class GlassTokens(val radius: Float, val refraction: Float, val edge: Float, val blur: Float, val tint: Float, val highlight: Float, val ior: Float = 1.46f, val curvature: Float = 1.65f, val dispersion: Float = .015f, val lightAngle: Float = -125f, val lightElevation: Float = 35f, val shininess: Float = 24f, val fresnel: Float = .65f, val rimWidth: Float = 2.1f, val shade: Float = .13f, val environment: Float = .16f, val iridescence: Float = .26f, val filmThickness: Float = 320f, val filmVariation: Float = 110f, val filmIor: Float = 1.38f, val spectralWidth: Float = 5f, val scattering: Float = .08f, val filmRoughness: Float = 18f, val filmSaturation: Float = .85f, val edgeClarity: Float = .15f) {
    init {
        require(filmRoughness in 0f..100f && filmSaturation in 0f..1f && edgeClarity in 0f..1f)
        require(iridescence in 0f..0.65f && filmThickness in 80f..800f && filmVariation in 0f..250f && filmIor in 1.1f..2f && spectralWidth in .5f..18f && scattering in 0f..0.2f)
        require(ior in 1f..2f && curvature in 0f..4f && dispersion in 0f..0.08f && lightAngle.isFinite() && lightElevation in 5f..85f && shininess in 2f..128f && fresnel in 0f..1f && rimWidth in .25f..10f && shade in 0f..0.5f && environment in 0f..0.6f)
        require(radius in 0f..160f && refraction in 0f..40f && edge in 0f..80f && blur in 0f..48f && tint in 0f..1f && highlight in 0f..1f)
    }
    companion object {
        fun of(variant: GlassVariant) = when(variant) {
            GlassVariant.Clear -> GlassTokens(32f,15f,18f,1.8f,.12f,.36f)
            GlassVariant.Regular -> GlassTokens(28f,11f,16f,4f,.26f,.29f, iridescence = .12f, scattering = .04f)
            GlassVariant.Opaque -> GlassTokens(24f,0f,0f,0f,1f,0f, iridescence = 0f, scattering = 0f)
        }
    }
}
/** Tier B with an explicit same-root backdrop on API 33+, otherwise D.
 * No capture of other apps, arbitrary Compose subtrees, or screen content is performed. */
@Composable
fun GlassSurface(
    modifier: Modifier = Modifier,
    variant: GlassVariant = GlassVariant.Regular,
    backdrop: GlassBackdrop? = null,
    tokens: GlassTokens = GlassTokens.of(variant),
    dark: Boolean = false,
    forceOpaque: Boolean = false,
    content: @Composable BoxScope.() -> Unit
) {
    var origin by remember { mutableStateOf<Offset?>(null) }
    val fallback = MaterialTheme.colorScheme.surface
    val shape = RoundedCornerShape(tokens.radius.dp)
    val optical = remember(backdrop, variant, forceOpaque) {
        if (Build.VERSION.SDK_INT >= 33 && !forceOpaque && variant != GlassVariant.Opaque && backdrop != null && !backdrop.bitmap.isRecycled)
            runCatching { Optical33(backdrop.bitmap) }.getOrNull() else null
    }
    Box(modifier.onGloballyPositioned { origin = it.positionInRoot() }.clip(shape).drawBehind {
        val pos = origin
        val frame = backdrop
        val covered = pos != null && frame != null && frame.boundsInRoot.width > 0 && frame.boundsInRoot.height > 0 &&
            pos.x >= frame.boundsInRoot.left && pos.y >= frame.boundsInRoot.top &&
            pos.x + size.width <= frame.boundsInRoot.right + .5f && pos.y + size.height <= frame.boundsInRoot.bottom + .5f
        var drawn = false
        if (Build.VERSION.SDK_INT >= 33 && optical != null && covered && pos != null && frame != null && !frame.bitmap.isRecycled) {
            drawIntoCanvas { canvas ->
                if (canvas.nativeCanvas.isHardwareAccelerated) drawn = runCatching {
                    optical.draw(canvas.nativeCanvas, size.width, size.height, pos, frame.boundsInRoot, density, tokens, dark)
                }.isSuccess
            }
        }
        if (!drawn && Build.VERSION.SDK_INT >= 31 && !forceOpaque && variant != GlassVariant.Opaque && covered && pos != null && frame != null && !frame.bitmap.isRecycled) {
            drawIntoCanvas { canvas -> if (canvas.nativeCanvas.isHardwareAccelerated) drawn = runCatching {
                Blur31.draw(canvas.nativeCanvas, frame.bitmap, frame.boundsInRoot, pos, size.width, size.height, density, tokens.blur, fallback.toArgb())
            }.isSuccess }
        }
        if (!drawn) drawRect(fallback)
    }, content = content)
}

/** Opaque Material3 text-button interior keeps labels legible over unpredictable backdrops. */
@Composable
fun GlassButton(onClick: () -> Unit, modifier: Modifier = Modifier, backdrop: GlassBackdrop? = null,
    enabled: Boolean = true, forceOpaque: Boolean = false, dark: Boolean = false, content: @Composable () -> Unit) {
    GlassSurface(modifier = modifier, backdrop = backdrop, forceOpaque = forceOpaque, dark = dark) {
        TextButton(onClick = onClick, enabled = enabled, modifier = Modifier.padding(4.dp)
            .background(MaterialTheme.colorScheme.surface, RoundedCornerShape(20.dp))) { content() }
    }
}
