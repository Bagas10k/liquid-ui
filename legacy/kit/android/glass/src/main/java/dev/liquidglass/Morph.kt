package dev.liquidglass

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.snap
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.Dp

/** Animate layout geometry, not a screenshot or scale transform. Caller supplies actual backdrop. */
@Composable
fun MorphGlassSurface(width: Dp, height: Dp, radius: Float, modifier: Modifier = Modifier,
    backdrop: GlassBackdrop? = null, tokens: GlassTokens = GlassTokens.of(GlassVariant.Clear),
    dark: Boolean = false, reduceMotion: Boolean = false, forceOpaque: Boolean = false,
    content: @Composable BoxScope.() -> Unit) {
    val w by animateDpAsState(width, if(reduceMotion) snap() else spring(dampingRatio=.85f,stiffness=240f), label="glass width")
    val h by animateDpAsState(height, if(reduceMotion) snap() else spring(dampingRatio=.85f,stiffness=240f), label="glass height")
    val r by animateFloatAsState(radius, if(reduceMotion) snap() else spring(dampingRatio=.85f,stiffness=240f), label="glass radius")
    GlassSurface(modifier=modifier.size(w,h), backdrop=backdrop, tokens=tokens.copy(radius=r.coerceIn(0f,160f)), dark=dark, forceOpaque=forceOpaque, content=content)
}
