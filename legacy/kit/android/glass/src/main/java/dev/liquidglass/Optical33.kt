package dev.liquidglass

import android.annotation.TargetApi
import android.graphics.Bitmap
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RuntimeShader
import android.graphics.Shader
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect

@TargetApi(33)
internal class Optical33(bitmap: Bitmap) {
    private val shader = RuntimeShader(AGSL)
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val bw = bitmap.width.toFloat()
    private val bh = bitmap.height.toFloat()
    init { shader.setInputShader("backdrop", BitmapShader(bitmap, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP)); paint.shader = shader }
    fun draw(canvas: Canvas, width: Float, height: Float, origin: Offset, bounds: Rect, density: Float, t: GlassTokens, dark: Boolean, shapes: List<GlassShapePx> = emptyList(), mergePx: Float = 0f) {
        shader.setFloatUniform("size", width, height)
        shader.setFloatUniform("shapeCount", shapes.size.toFloat())
        shader.setFloatUniform("mergeWidth", mergePx)
        val radii = FloatArray(4)
        for (i in 0..3) {
            val q = shapes.getOrNull(i)
            shader.setFloatUniform("shape$i", q?.x ?: 0f, q?.y ?: 0f, (q?.width ?: 0f)/2, (q?.height ?: 0f)/2)
            radii[i] = q?.radius ?: 0f
        }
        shader.setFloatUniform("radii", *radii)
        shader.setFloatUniform("origin", origin.x-bounds.left, origin.y-bounds.top)
        shader.setFloatUniform("scale", bw/bounds.width, bh/bounds.height)
        shader.setFloatUniform("radius", t.radius*density)
        shader.setFloatUniform("refract", t.refraction*density)
        shader.setFloatUniform("edgeWidth", t.edge*density)
        shader.setFloatUniform("blur", t.blur*density)
        shader.setFloatUniform("tint", t.tint)
        shader.setFloatUniform("highlight", t.highlight)
        shader.setFloatUniform("rimWidth", t.rimWidth*density)
        shader.setFloatUniform("ior", t.ior)
        shader.setFloatUniform("curvature", t.curvature)
        shader.setFloatUniform("dispersion", t.dispersion)
        shader.setFloatUniform("shininess", t.shininess)
        shader.setFloatUniform("fresnel", t.fresnel)
        shader.setFloatUniform("shade", t.shade)
        shader.setFloatUniform("environment", t.environment)
        shader.setFloatUniform("iridescence", t.iridescence)
        shader.setFloatUniform("filmThickness", t.filmThickness)
        shader.setFloatUniform("filmVariation", t.filmVariation)
        shader.setFloatUniform("filmIor", t.filmIor)
        shader.setFloatUniform("spectralWidth", t.spectralWidth*density)
        shader.setFloatUniform("scattering", t.scattering)
        shader.setFloatUniform("filmRoughness", t.filmRoughness)
        shader.setFloatUniform("filmSaturation", t.filmSaturation)
        shader.setFloatUniform("edgeClarity", t.edgeClarity)
        val a = Math.toRadians(t.lightAngle.toDouble()); val e = Math.toRadians(t.lightElevation.toDouble())
        shader.setFloatUniform("light", (kotlin.math.cos(a)*kotlin.math.cos(e)).toFloat(), (kotlin.math.sin(a)*kotlin.math.cos(e)).toFloat(), kotlin.math.sin(e).toFloat())
        shader.setFloatUniform("baseColor", if(dark) .10f else .98f, if(dark) .12f else .99f, if(dark) .15f else 1f)
        canvas.drawRect(0f,0f,width,height,paint)
    }
}
private const val AGSL = """
uniform shader backdrop;
uniform float2 size, origin, scale;
uniform float radius, refract, edgeWidth, blur, tint, highlight, rimWidth, ior, curvature, dispersion, shininess, fresnel, shade, environment;
uniform float3 baseColor, light;
uniform float shapeCount, mergeWidth;
uniform float4 shape0, shape1, shape2, shape3, radii;
uniform float iridescence, filmThickness, filmVariation, filmIor, spectralWidth, scattering, filmRoughness, filmSaturation, edgeClarity;
float sd(float2 p,float2 h,float r){float2 q=abs(p)-h+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}
float unite(float a,float b){if(mergeWidth<=0.0)return min(a,b);float k=max(mergeWidth,0.001),h=max(k-abs(a-b),0.0)/k;return min(a,b)-h*h*k*0.25;}
float one(float2 p,float4 q,float r){return sd(p-q.xy,q.zw,min(r,min(q.z,q.w)));}
float field(float2 p){if(shapeCount<0.5)return sd(p-size*0.5,size*0.5,min(radius,min(size.x,size.y)*0.5));float d=one(p,shape0,radii.x);if(shapeCount>1.5)d=unite(d,one(p,shape1,radii.y));if(shapeCount>2.5)d=unite(d,one(p,shape2,radii.z));if(shapeCount>3.5)d=unite(d,one(p,shape3,radii.w));return d;}
float3 sampleAt(float2 p){return float3(backdrop.eval((p+origin)*scale).rgb);}
// Bounded 5x5 Gaussian approximation; unlike web, this is a direct shader kernel.
float weight(int i){return i==0?0.375:(abs(i)==1?0.25:0.0625);}
float3 blurred(float2 s,float e){if(blur<=0.001)return sampleAt(s);float b=blur*0.6928203;float3 c=float3(0.0);for(int j=-2;j<=2;j++){for(int i=-2;i<=2;i++){c+=sampleAt(s+float2(float(i),float(j))*b)*weight(i)*weight(j);}}return mix(c,sampleAt(s),edgeClarity*e);}
float3 filmBand(float opd,float spread,float3 w){float3 p=6.283185307/w;return 0.5-0.5*cos(p*opd)*exp(-0.5*p*p*spread*spread);}
half4 main(float2 p){
 float d=field(p),depth=max(-d,0.0);float alpha=shapeCount<0.5?1.0:1.0-smoothstep(-0.75,0.75,d);if(alpha<=0.0)return half4(0.0);float e=1.0-clamp(depth/max(edgeWidth,0.001),0.0,1.0);
 float2 n=float2(field(p+float2(0.5,0.0))-field(p-float2(0.5,0.0)),field(p+float2(0.0,0.5))-field(p-float2(0.0,0.5)));n/=max(length(n),0.001);
 float tilt=edgeWidth>0.0?sin(e*1.5707963)*curvature:0.0;float3 N=normalize(float3(n*tilt,1.0));float eta=1.0/ior,ct=sqrt(max(0.0,1.0-eta*eta*(1.0-N.z*N.z)));float2 delta=-n*refract*max(0.0,ct-eta*N.z)*tilt*2.0;float2 s=p+delta;float3 col=blurred(s,e);
 if(dispersion>0.0){col.r=blurred(s-delta*dispersion*e*0.65,e).r;col.b=blurred(s+delta*dispersion*e,e).b;}
 float f0=pow((ior-1.0)/(ior+1.0),2.0),fr=f0+(1.0-f0)*pow(1.0-N.z,5.0);float spec=pow(max(0.0,dot(N,normalize(light+float3(0.0,0.0,1.0)))),shininess);float rim=(1.0-smoothstep(0.0,rimWidth,depth))*max(0.0,dot(n,light.xy));float shine=clamp(highlight*(spec*e*0.65+rim*0.85)+fr*fresnel*e,0.0,0.85);
 col=mix(col,baseColor,tint);col=mix(col,sampleAt(p+n*edgeWidth*0.85),environment*e*fr);col=mix(col,float3(1.0),shine);col*=1.0-shade*e*max(0.0,-dot(n,light.xy));if(edgeWidth>0.0 && e>0.0 && (iridescence>0.0 || scattering>0.0)){
 float facing=clamp(dot(N,light),0.0,1.0),cosT=sqrt(max(0.0,1.0-(1.0-facing*facing)/(filmIor*filmIor)));
 float direction=clamp(0.5+0.5*dot(n,light.xy),0.0,1.0);
 float thickness=filmThickness+filmVariation*(0.65*direction+0.35*(1.0-e));
 float opd=2.0*filmIor*thickness*cosT;
 float spread=2.0*filmIor*cosT*filmRoughness;float3 spectrum=0.25*filmBand(opd,spread,float3(580.0,515.0,430.0))+0.5*filmBand(opd,spread,float3(610.0,545.0,460.0))+0.25*filmBand(opd,spread,float3(640.0,575.0,490.0));spectrum=mix(float3(dot(spectrum,float3(0.2126,0.7152,0.0722))),spectrum,filmSaturation);
 float amount=iridescence*(1.0-smoothstep(0.0,spectralWidth,depth))*(0.18+0.82*direction)*(0.45+0.55*e);
 float scatter=scattering*(1.0-smoothstep(0.0,spectralWidth*2.5,depth))*direction*e;
 col=mix(col,float3(1.0),scatter);col=mix(col,float3(0.48)+0.52*spectrum,amount);
 }return half4(half3(col*alpha),half(alpha));
}
"""
