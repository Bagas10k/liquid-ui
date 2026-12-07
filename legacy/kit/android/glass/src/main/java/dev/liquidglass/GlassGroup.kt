package dev.liquidglass

import android.os.Build
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** Center, size, radius in dp relative to the host group. Keep foreground controls semantic. */
data class GlassShape(val x: Dp, val y: Dp, val width: Dp, val height: Dp, val radius: Dp) {
    init { require(listOf(x,y,width,height,radius).all { it.value.isFinite() } && width.value>0 && height.value>0 && radius.value>=0) }
}
internal data class GlassShapePx(val x: Float,val y: Float,val width: Float,val height: Float,val radius: Float)

/** AGSL union of up to four shapes, recalculated each draw. API 29–32 or unavailable source:
 * opaque independent rounded surfaces (no false optical merge claim). Parent supplies exact group size.
 * Animate shape parameters with Compose springs; never transform the host itself. */
@Composable
fun GlassGroupSurface(
    shapes: List<GlassShape>, modifier: Modifier = Modifier,
    backdrop: GlassBackdrop? = null, merge: Dp = 24.dp,
    variant: GlassVariant = GlassVariant.Clear,
    tokens: GlassTokens = GlassTokens.of(variant), dark: Boolean = false,
    forceOpaque: Boolean = false, content: @Composable BoxScope.() -> Unit
) {
    require(shapes.size<=4 && merge.value.isFinite() && merge.value>=0)
    var origin by remember { mutableStateOf<Offset?>(null) }
    val solid = MaterialTheme.colorScheme.surface
    val optical = remember(backdrop,variant,forceOpaque) {
        if (Build.VERSION.SDK_INT>=33 && !forceOpaque && variant!=GlassVariant.Opaque && backdrop!=null && !backdrop.bitmap.isRecycled)
            runCatching { Optical33(backdrop.bitmap) }.getOrNull() else null
    }
    Box(modifier.onGloballyPositioned { origin=it.positionInRoot() }.drawBehind {
        if (shapes.isEmpty()) return@drawBehind
        val px = shapes.map { GlassShapePx(it.x.toPx(),it.y.toPx(),it.width.toPx(),it.height.toPx(),it.radius.toPx()) }
        val pos=origin; val frame=backdrop
        val covered=pos!=null && frame!=null && frame.boundsInRoot.width>0 && frame.boundsInRoot.height>0 && pos.x>=frame.boundsInRoot.left && pos.y>=frame.boundsInRoot.top && pos.x+size.width<=frame.boundsInRoot.right+.5f && pos.y+size.height<=frame.boundsInRoot.bottom+.5f
        var drawn=false
        if (Build.VERSION.SDK_INT>=33 && optical!=null && covered && pos!=null && frame!=null && !frame.bitmap.isRecycled) {
            drawIntoCanvas { c -> if(c.nativeCanvas.isHardwareAccelerated) drawn=runCatching { optical.draw(c.nativeCanvas,size.width,size.height,pos,frame.boundsInRoot,density,tokens,dark,px,merge.toPx()) }.isSuccess }
        }
        if (!drawn) for (q in px) {
            val r=minOf(q.radius,q.width/2,q.height/2)
            drawRoundRect(solid,Offset(q.x-q.width/2,q.y-q.height/2),Size(q.width,q.height),CornerRadius(r,r))
        }
    },content=content)
}
