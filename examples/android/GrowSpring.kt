package grow.ui

import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.expm1
import kotlin.math.sin
import kotlin.math.sqrt

/** Scalar grow-motion spring. Time is in milliseconds, velocity in units per second. */
class GrowSpring(
    from: Double,
    to: Double,
    velocity: Double = 0.0,
    private val stiffness: Double = 1024.0,
    private val damping: Double = 48.0,
    private val mass: Double = 1.0
) {
    data class Sample(val value: Double, val velocity: Double)

    val target = to
    private val initial = Sample(from, velocity)
    private val d = from - to
    private val k = stiffness / mass
    private val a = damping / mass / 2.0
    private val q2 = k - a * a
    private val q = sqrt(abs(q2))

    init {
        require(from.isFinite() && to.isFinite() && d.isFinite() && velocity.isFinite())
        require(mass.isFinite() && mass > 0.0 && stiffness.isFinite() && stiffness > 0.0)
        require(damping.isFinite() && damping >= 0.0)
        require(k > 0.0 && q2.isFinite())
    }

    /** Sample this segment without advancing or reading a clock. */
    fun at(milliseconds: Double): Sample {
        require(milliseconds.isFinite() && milliseconds >= 0.0)
        val t = milliseconds / 1000.0
        if (t == 0.0) return initial
        val v = initial.velocity
        if (q2 < 0.0) {
            // Avoid loss of precision when roots are very close or far apart.
            val fast = -a - q
            val slow = k / fast
            val e = exp(slow * t)
            val h = e * -expm1(-2.0 * q * t) / (2.0 * q)
            val b = v - slow * d
            return Sample(
                target + d * e + b * h,
                slow * d * e + b * (exp(fast * t) + slow * h)
            )
        }

        val e = exp(-a * t)
        if (e == 0.0) return Sample(target, 0.0)
        val c = cos(q * t)
        // At critical damping, sin(qt) / q approaches t.
        val h = if (q == 0.0) t else sin(q * t) / q
        return Sample(
            target + e * (d * c + (v + a * d) * h),
            e * (v * c - (a * v + k * d) * h)
        )
    }

    /** Begin a new segment at time zero, preserving position and signed velocity. */
    fun retarget(milliseconds: Double, to: Double): GrowSpring {
        val current = at(milliseconds)
        return GrowSpring(current.value, to, current.velocity, stiffness, damping, mass)
    }
}
