package dev.liquidglass

import kotlin.math.*

/** Pure reference math, independent of Compose/Android SDK. RGB uses sRGB 0..1. */
data class MaterialRgb(val r: Double, val g: Double, val b: Double) {
    init { require(listOf(r,g,b).all { it.isFinite() && it in 0.0..1.0 }) }
}
data class MaterialLab(val l: Double, val a: Double, val b: Double)
data class ColorMaterialSettings(
    val color: MaterialRgb = MaterialRgb(32.0/255,36.0/255,44.0/255),
    val opacity: Double = .91, val gradient: Double = .055,
    val blurMin: Double = 4.0, val blurMax: Double = 10.0,
    val compressionLight: Double = .08, val compressionStart: Double = .15,
    val compressionEnd: Double = .72, val gradientAngle: Double = -125.0,
    val gradientFollow: Double = .8, val blurAdapt: Double = 1.0
) {
    init { require(opacity in 0.0..1.0 && gradient in 0.0..0.15 && blurMin in 0.0..48.0 && blurMax in blurMin..48.0 && compressionLight in 0.0..0.2 && compressionStart in 0.0..0.95 && compressionEnd in .01..1.0 && compressionEnd > compressionStart && gradientAngle.isFinite() && gradientFollow in 0.0..1.0 && blurAdapt in 0.0..1.0) }
}
data class ColorMaterialFrame(val colors: List<MaterialRgb>, val opacity: Double, val angle: Double, val blur: Double, val lift: Double, val whiteForeground: Boolean, val needsBacking: Boolean)
object ColorMaterialMath {
    private fun clamp(x: Double) = x.coerceIn(0.0,1.0)
    private fun smooth(x: Double): Double { val t=clamp(x); return t*t*(3-2*t) }
    private fun linear(x: Double) = if(x<=.04045) x/12.92 else ((x+.055)/1.055).pow(2.4)
    private fun srgb(x: Double) = if(x<=.0031308) 12.92*x else 1.055*x.pow(1.0/2.4)-.055
    fun toLab(rgb: MaterialRgb): MaterialLab {
        val (r,g,b)=listOf(rgb.r,rgb.g,rgb.b).map(::linear)
        val l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b); val m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b); val s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b)
        return MaterialLab(.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s)
    }
    fun fromLab(v: MaterialLab): MaterialRgb {
        val L=clamp(v.l)
        fun inverse(c:Double):List<Double>{val a=v.a*c;val b=v.b*c;val l=(L+.3963377774*a+.2158037573*b).pow(3);val m=(L-.1055613458*a-.0638541728*b).pow(3);val s=(L-.0894841775*a-1.291485548*b).pow(3);return listOf(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s)}
        var rgb=inverse(1.0);if(rgb.any{it !in 0.0..1.0}){var lo=0.0;var hi=1.0;repeat(16){val mid=(lo+hi)/2;if(inverse(mid).all{it in 0.0..1.0})lo=mid else hi=mid};rgb=inverse(lo)}
        val (r,g,b)=rgb.map{clamp(srgb(clamp(it)))};return MaterialRgb(r,g,b)
    }
    fun compression(area: Double, referenceArea: Double):Double{ require(area.isFinite()&&referenceArea.isFinite()&&area>0&&referenceArea>0);return clamp(1-sqrt(area/referenceArea)) }
    private fun lum(r:Double,g:Double,b:Double)=.2126*linear(r)+.7152*linear(g)+.0722*linear(b)
    fun evaluate(c:ColorMaterialSettings, compression:Double=0.0, lightAngle:Double=c.gradientAngle, brightnessOffset:Double=0.0, opaque:Boolean=false):ColorMaterialFrame{
        require(listOf(compression,lightAngle,brightnessOffset).all{it.isFinite()});val t=smooth((compression-c.compressionStart)/(c.compressionEnd-c.compressionStart));val lab=toLab(c.color);val lift=t*c.compressionLight*(1-smooth((lab.l-.32)/.38));val l=clamp(lab.l+lift+brightnessOffset.coerceIn(-.12,.12));val colors=listOf(l+c.gradient,l+c.gradient*.15,l-c.gradient*.72).map{fromLab(lab.copy(l=it))};val alpha=if(opaque)1.0 else c.opacity
        val low=lum(colors.minOf{it.r}*alpha,colors.minOf{it.g}*alpha,colors.minOf{it.b}*alpha);val high=lum(colors.maxOf{it.r}*alpha+1-alpha,colors.maxOf{it.g}*alpha+1-alpha,colors.maxOf{it.b}*alpha+1-alpha);val white=1.05/(high+.05);val black=(low+.05)/.05
        val d=((lightAngle-c.gradientAngle+540)%360+360)%360-180;return ColorMaterialFrame(colors,alpha,c.gradientAngle+d*c.gradientFollow,if(opaque)0.0 else c.blurMin+(c.blurMax-c.blurMin)*(1-t)*c.blurAdapt,lift,white>=black,max(white,black)<4.5)
    }
}
