package dev.liquidglass

import android.os.Build
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.BlurredEdgeTreatment
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

enum class GlassScrollEdge { Top, Bottom }
enum class GlassScrollStyle { Soft, Hard, None }

/** Place between scrolling content and pinned controls in a Box of matching viewport dimensions.
 * backdrop: app-owned bitmap of THIS viewport, excluding pinned controls. Null or API <31 uses scrim.
 * strength is supplied by caller's scroll state (0..1). No pointer interception or semantics.
 * Soft mode crossfades a blurred texture, not exact variable-sigma blur. Full viewport blur costs GPU memory.
 */
@Composable
fun BoxScope.GlassScrollEdgeOverlay(
    backdrop: ImageBitmap? = null,
    edge: GlassScrollEdge = GlassScrollEdge.Top,
    style: GlassScrollStyle = GlassScrollStyle.Soft,
    length: Dp = 160.dp,
    blur: Dp = 24.dp,
    tint: Float = .65f,
    softness: Float = .78f,
    color: Color = Color(0xFFE9EFF2),
    strength: Float = 1f,
    reduceTransparency: Boolean = false
) {
    val a = strength.coerceIn(0f, 1f)
    if (style == GlassScrollStyle.None || a == 0f || length <= 0.dp) return
    val hard = style == GlassScrollStyle.Hard || reduceTransparency
    val canBlur = Build.VERSION.SDK_INT >= 31 && backdrop != null && blur > 0.dp && !reduceTransparency
    Box(Modifier.matchParentSize().graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }
        .drawWithContent {
            drawContent()
            val extent = length.toPx().coerceIn(1f, size.height.coerceAtLeast(1f))
            val start = if (edge == GlassScrollEdge.Top) 0f else size.height
            val end = if (edge == GlassScrollEdge.Top) extent else size.height - extent
            val plateau = if (hard) 1f else (1f - softness.coerceIn(.1f, 1f))
            val mask = Brush.linearGradient(0f to Color.Black.copy(alpha = if (reduceTransparency) 1f else a),
                plateau to Color.Black.copy(alpha = if (reduceTransparency) 1f else a), 1f to Color.Transparent,
                start = Offset(0f,start), end = Offset(0f,end))
            if (hard) {
                val y = if(edge == GlassScrollEdge.Top) extent else 0f
                val h = (size.height-extent).coerceAtLeast(0f)
                drawRect(Color.Transparent,topLeft=Offset(0f,y),size=androidx.compose.ui.geometry.Size(size.width,h),blendMode=BlendMode.Clear)
                if (!reduceTransparency && a < 1f) drawRect(Color.Black.copy(alpha=a),blendMode=BlendMode.DstIn)
            } else drawRect(mask, blendMode=BlendMode.DstIn)
        }) {
        if (canBlur && backdrop != null) Image(backdrop, contentDescription=null, contentScale=ContentScale.FillBounds,
            modifier=Modifier.matchParentSize().blur(blur.coerceIn(0.dp,48.dp), edgeTreatment=BlurredEdgeTreatment.Unbounded))
        Box(Modifier.matchParentSize().drawWithContent {
            drawRect(color.copy(alpha=if(reduceTransparency) 1f else tint.coerceIn(0f,1f)))
        })
    }
}
