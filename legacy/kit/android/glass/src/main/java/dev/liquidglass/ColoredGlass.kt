package dev.liquidglass

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import kotlin.math.*

/** Source adapter. Pass animated actual area ratio or compression from the shared motion track.
 * This coat preserves original optics underneath. Native SDK/device verification required. */
@Composable
fun ColoredGlassSurface(modifier:Modifier=Modifier, backdrop:GlassBackdrop?=null,
    material:ColorMaterialSettings=ColorMaterialSettings(), compression:Double=0.0,
    brightnessOffset:Double=0.0, tokens:GlassTokens=GlassTokens.of(GlassVariant.Clear),
    dark:Boolean=false, forceOpaque:Boolean=false, content:@Composable BoxScope.()->Unit) {
    val frame=ColorMaterialMath.evaluate(material,compression,tokens.lightAngle.toDouble(),brightnessOffset,forceOpaque||backdrop==null)
    val foreground=if(frame.whiteForeground)Color.White else Color.Black
    GlassSurface(modifier=modifier, variant=GlassVariant.Clear, backdrop=backdrop,
        tokens=tokens.copy(blur=frame.blur.toFloat()), dark=dark, forceOpaque=forceOpaque) {
        Box(Modifier.matchParentSize().drawBehind {
            val rad=frame.angle*Math.PI/180;val dx=cos(rad).toFloat();val dy=sin(rad).toFloat();val half=(abs(dx)*size.width+abs(dy)*size.height)/2
            val start=center+Offset(dx*half,dy*half);val end=center-Offset(dx*half,dy*half)
            val colors=frame.colors.map { Color(it.r.toFloat(),it.g.toFloat(),it.b.toFloat(),frame.opacity.toFloat()) }
            if(half>0) drawRect(Brush.linearGradient(colors,start,end))
        })
        CompositionLocalProvider(LocalContentColor provides foreground) {
            // Wrap content in a solid backing when conservative contrast is insufficient.
            Box(if(frame.needsBacking) Modifier.background(if(frame.whiteForeground)Color.Black else Color.White,RoundedCornerShape(8.dp)).padding(horizontal=6.dp,vertical=3.dp) else Modifier,content=content)
        }
    }
}
