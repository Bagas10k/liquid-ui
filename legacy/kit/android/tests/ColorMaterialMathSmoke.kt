import dev.liquidglass.*
fun main(){val s=ColorMaterialSettings();val a=ColorMaterialMath.evaluate(s);val b=ColorMaterialMath.evaluate(s,.8);check(b.lift>a.lift);check(b.blur<a.blur);check(ColorMaterialMath.compression(25.0,100.0)==.5);val c=ColorMaterialMath.fromLab(ColorMaterialMath.toLab(s.color));check(kotlin.math.abs(c.r-s.color.r)<1e-5);println("PASS: Kotlin pure math (not Compose build)")}
