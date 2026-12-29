const A=Math.PI;function E(a,[i,s],[n,o],r,e,p,u,d){if(i===n&&s===o)return;if(!r||!e)return a.push(["L",n,o]);r=Math.abs(r),e=Math.abs(e);const h=p%360*A/180,c=Math.cos(h),t=Math.sin(h);let l=((i-n)*c+(s-o)*t)/(2*r),v=((s-o)*c-(i-n)*t)/(2*e);const f=Math.hypot(l,v);f>1&&(r*=f,e*=f,l/=f,v/=f);const g=(u===d?-1:1)*Math.sqrt(Math.max(0,1/(f*f)-1)),m=g*v,b=-g*l,x=Math.atan2(v-b,l-m);let w=Math.atan2(-v-b,-l-m)-x;d&&w<0&&(w+=2*A),!d&&w>0&&(w-=2*A);const y=Math.max(1,Math.ceil(Math.abs(w)/(A/2)-1e-10)),M=w/y,T=4/3*Math.tan(M/4),C=($,F=0)=>{const S=r*(m+Math.cos($)-F*Math.sin($)),P=e*(b+Math.sin($)+F*Math.cos($));return[(i+n)/2+c*S-t*P,(s+o)/2+t*S+c*P]};for(let $=0;$<y;$++){const F=x+$*M,S=F+M;a.push(["C",...C(F,T),...C(S,-T),...$===y-1?[n,o]:C(S)])}}function k(a){if(typeof a!="string")throw new TypeError("Expected SVG path data");const i=[],s=/[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/iy;let n=0,o="",r="",e=[0,0],p=e,u;const d=()=>{throw new SyntaxError("Invalid SVG path at "+n)},h=()=>{for(;n<a.length&&/[\s,]/.test(a[n]);)n++};function c(t=!1){if(h(),t)return a[n]!=="0"&&a[n]!=="1"&&d(),+a[n++];s.lastIndex=n;const l=s.exec(a);return(!l||!Number.isFinite(+l[0]))&&d(),n=s.lastIndex,+l[0]}for(h();n<a.length;){/[A-Za-z]/.test(a[n])&&(o=a[n++]);const t=o.toUpperCase();!i.length&&t!=="M"&&d();const[l,v]=e,[f,g]=o===t?[0,0]:e,m=()=>[f+c(),g+c()],b=()=>[2*l-u[0],2*v-u[1]];if(t==="M")e=p=m(),i.push(["M",...e]),o=o==="m"?"l":"L";else if(t==="L"||t==="H"||t==="V")e=t==="H"?[f+c(),v]:t==="V"?[l,g+c()]:m(),i.push(["L",...e]);else if(t==="C"||t==="S"){const x=t==="C"?m():r==="S"||r==="C"?b():e;u=m(),e=m(),i.push(["C",...x,...u,...e])}else if(t==="Q"||t==="T")u=t==="Q"?m():r==="T"||r==="Q"?b():e,e=m(),i.push(["Q",...u,...e]);else if(t==="A"){const x=c(),w=c(),y=c(),M=c(!0),T=c(!0),C=m();E(i,e,C,x,w,y,M,T),e=C}else t==="Z"?(i.push(["Z"]),e=p,o=""):d();r=t,h()}return i.length||d(),i}function I(a){if(!Number.isFinite(a))throw new RangeError("Invalid SVG coordinate");return String(+a.toFixed(4))}function L(a,i){return'"'+a.replace(/["\\$\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069\ud800-\udfff]/gu,s=>{if(s==="$"&&i)return s;if(s==='"'||s==="\\"||s==="$")return"\\"+s;const n=s.charCodeAt(0),o=(n>=55296&&n<=57343?65533:n).toString(16);return i?"\\u{"+o+"}":"\\u"+o.padStart(4,"0")})+'"'}function D(a,[i,...s]){const n=s.map(I),o=p=>`CGPoint(x: ${n[p]}, y: ${n[p+1]})`,r=o(n.length-2),e=i==="M"?`move(to: ${r})`:i==="L"?`addLine(to: ${r})`:i==="C"?`addCurve(to: ${r}, control1: ${o(0)}, control2: ${o(2)})`:i==="Q"?`addQuadCurve(to: ${r}, control: ${o(0)})`:"closeSubpath()";return`            ${a}.${e}`}function V({type:a,size:i,width:s,cap:n,join:o,grid:r,label:e,layers:p}){const u=p.map(({name:d,segments:h,color:c})=>{const[t,l,v]=c.slice(1).match(/../g),f=`Color(.sRGB, red: 0x${t} / 255, green: 0x${l} / 255, blue: 0x${v} / 255)`;return`            var ${d} = Path()
${h.map(g=>D(d,g)).join(`
`)}
            context.stroke(${d}, with: .color(${f}), style: stroke)`}).join(`

`);return`import SwiftUI

struct ${a}Icon: View {
    var size: CGFloat = ${i}

    var body: some View {
        Canvas { context, bounds in
            let scale = min(bounds.width, bounds.height) / ${r}
            context.translateBy(x: bounds.width / 2 - 12 * scale, y: bounds.height / 2 - 12 * scale)
            context.scaleBy(x: scale, y: scale)
            let stroke = StrokeStyle(lineWidth: ${s}, lineCap: .${n}, lineJoin: .${o}, miterLimit: 2)

${u}
        }
        .frame(width: size, height: size)
        ${e?`.accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(verbatim: `+L(e,!0)+"))":".accessibilityHidden(true)"}
    }
}`}const G={M:"moveTo",L:"lineTo",C:"cubicTo",Q:"quadTo",Z:"close"};function j({type:a,size:i,width:s,cap:n,join:o,grid:r,label:e,layers:p}){const u=p.map(({name:h,segments:c})=>{const t=c.map(([l,...v])=>`        ${G[l]}(${v.map(f=>I(f)+"f").join(", ")})`);return`    private val ${h} = Path().apply {
${t.join(`
`)}
    }`}).join(`
`),d=p.map(({name:h,color:c},t)=>(t&&c===p[0].color?"":`            paint.color = 0xFF${c.slice(1)}.toInt()
            paint.alpha = iconAlpha
`)+`            canvas.drawPath(${h}, paint)`).join(`
`);return`import android.content.res.Resources
import android.graphics.Canvas
import android.graphics.ColorFilter
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PixelFormat
import android.graphics.drawable.Drawable
import kotlin.math.roundToInt

class ${a}Drawable(resources: Resources, sizeDp: Float = ${i}f) : Drawable() {
    val label: String? = ${e?L(e,!1):"null"}
    private val side = (sizeDp * resources.displayMetrics.density).roundToInt().coerceAtLeast(1)
    private var iconAlpha = 255
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = ${s}f
        strokeCap = Paint.Cap.${n.toUpperCase()}
        strokeJoin = Paint.Join.${o.toUpperCase()}
        strokeMiter = 2f
    }
${u}

    override fun draw(canvas: Canvas) {
        val box = bounds
        val scale = minOf(box.width(), box.height()) / ${r}f
        if (scale <= 0f) return
        val saved = canvas.save()
        try {
            canvas.translate(box.exactCenterX() - 12f * scale, box.exactCenterY() - 12f * scale)
            canvas.scale(scale, scale)
${d}
        } finally {
            canvas.restoreToCount(saved)
        }
    }

    override fun getIntrinsicWidth() = side
    override fun getIntrinsicHeight() = side
    override fun getAlpha() = iconAlpha
    override fun setAlpha(alpha: Int) {
        iconAlpha = alpha.coerceIn(0, 255)
        invalidateSelf()
    }
    override fun getColorFilter() = paint.colorFilter
    override fun setColorFilter(colorFilter: ColorFilter?) {
        paint.colorFilter = colorFilter
        invalidateSelf()
    }
    @Deprecated("Required for compatibility with Drawable")
    override fun getOpacity() = PixelFormat.TRANSLUCENT
}

// val icon = ${a}Drawable(imageView.resources)
// imageView.setImageDrawable(icon)
// imageView.contentDescription = icon.label`}function z(a,{name:i,paths:s},{label:n="",size:o=24,stroke:r=1.75,corner:e="round",color:p="#142421",accent:u="#5576ee",duotone:d=!1}={}){if(a!=="swift"&&a!=="kotlin")throw new TypeError("Expected swift or kotlin");if(typeof i!="string"||!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(i)||!Array.isArray(s)||![1,2].includes(s.length))throw new TypeError("Expected a named Grow icon with one or two paths");if(!Number.isFinite(o)||o<1||o>4096||!Number.isFinite(r)||r<.5||r>4)throw new RangeError("Invalid icon measurement");if(!["round","bevel","sharp"].includes(e)||typeof n!="string"||![p,u].every(t=>typeof t=="string"&&/^#[\da-f]{6}$/i.test(t)))throw new TypeError("Invalid icon style");const h=i==="dots",c={type:"Grow"+i.split("-").map(t=>t[0].toUpperCase()+t.slice(1)).join(""),label:n,size:I(o),width:h?String(+(r*1.65).toFixed(3)):I(r),cap:h||e==="round"?"round":e==="sharp"?"square":"butt",join:e==="sharp"?"miter":e,grid:I(24+2*Math.max(0,r-3)),layers:s.map((t,l)=>({name:l?"detail":"base",color:l&&d?u:p,segments:k(t)}))};return a==="swift"?V(c):j(c)}export{z as nativeCode,k as normalizePath};
