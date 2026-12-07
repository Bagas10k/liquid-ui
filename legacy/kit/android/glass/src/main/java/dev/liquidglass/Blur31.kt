package dev.liquidglass

import android.annotation.TargetApi
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RenderEffect
import android.graphics.RenderNode
import android.graphics.Shader
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import kotlin.math.ceil

/** API 31/32 translucent fallback: actual app-owned bitmap, no spectral/refraction claim. */
@TargetApi(31)
internal object Blur31 {
    fun draw(canvas: Canvas, bitmap: Bitmap, bounds: Rect, origin: Offset, width: Float, height: Float, density: Float, blur: Float, tint: Int) {
        val w = ceil(width).toInt().coerceAtLeast(1); val h = ceil(height).toInt().coerceAtLeast(1)
        val radius = blur*density*0.6928203f
        val halo = ceil(radius*4).toInt()+2
        val node = RenderNode("lg-backdrop")
        node.setPosition(-halo, -halo, w+halo, h+halo)
        val rc = node.beginRecording(w+2*halo,h+2*halo)
        try {
            val dest = android.graphics.RectF(bounds.left-origin.x+halo,bounds.top-origin.y+halo,bounds.right-origin.x+halo,bounds.bottom-origin.y+halo)
            val bs = android.graphics.BitmapShader(bitmap, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP)
            val matrix = android.graphics.Matrix().apply { setScale(dest.width()/bitmap.width, dest.height()/bitmap.height); postTranslate(dest.left,dest.top) }
            bs.setLocalMatrix(matrix)
            rc.drawRect(0f,0f,(w+2*halo).toFloat(),(h+2*halo).toFloat(),Paint(Paint.FILTER_BITMAP_FLAG).apply { shader = bs })
        } finally { node.endRecording() }
        if (radius > .01f) node.setRenderEffect(RenderEffect.createBlurEffect(radius,radius,Shader.TileMode.CLAMP))
        val saved = canvas.save()
        try { canvas.clipRect(0f,0f,width,height); canvas.drawRenderNode(node) } finally { canvas.restoreToCount(saved) }
        val paint = Paint().apply { color = tint; alpha = 170 }
        canvas.drawRect(0f,0f,width,height,paint)
    }
}
