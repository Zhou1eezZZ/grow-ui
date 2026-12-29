import Foundation

/// A scalar trajectory matching grow-motion/physics.spring.
/// Time is in milliseconds. Velocity is in units per second.
struct GrowSpring: Sendable {
    struct Sample: Sendable, Equatable {
        let value: Double
        let velocity: Double
    }

    let target: Double
    private let initial: Sample
    private let stiffness: Double
    private let damping: Double
    private let mass: Double

    init(
        from: Double, to: Double, velocity: Double = 0,
        stiffness: Double = 1024, damping: Double = 48, mass: Double = 1
    ) {
        precondition(from.isFinite && to.isFinite && (from - to).isFinite && velocity.isFinite)
        precondition(mass.isFinite && mass > 0 && stiffness.isFinite && stiffness > 0)
        precondition(damping.isFinite && damping >= 0)
        let k = stiffness / mass
        let a = damping / mass / 2
        precondition(k > 0 && (k - a * a).isFinite)
        initial = Sample(value: from, velocity: velocity)
        target = to
        self.stiffness = stiffness
        self.damping = damping
        self.mass = mass
    }

    func at(_ milliseconds: Double) -> Sample {
        precondition(milliseconds.isFinite && milliseconds >= 0)
        if milliseconds == 0 { return initial }
        let t = milliseconds / 1000
        let k = stiffness / mass
        let a = damping / mass / 2
        let d = initial.value - target
        let v = initial.velocity
        let q2 = k - a * a
        let q = sqrt(abs(q2))

        if q2 < 0 {
            // A rationalized slow root and expm1 avoid subtraction of close roots.
            let fast = -a - q
            let slow = k / fast
            let e = exp(slow * t)
            let h = e * -expm1(-2 * q * t) / (2 * q)
            let b = v - slow * d
            return Sample(
                value: target + d * e + b * h,
                velocity: slow * d * e + b * (exp(fast * t) + slow * h)
            )
        }

        let e = exp(-a * t)
        if e == 0 { return Sample(value: target, velocity: 0) }
        let c = cos(q * t)
        // The continuous limit of sin(qt) / q at critical damping is t.
        let h = q == 0 ? t : sin(q * t) / q
        return Sample(
            value: target + e * (d * c + (v + a * d) * h),
            velocity: e * (v * c - (a * v + k * d) * h)
        )
    }

    /// Start a new segment at time zero with the current value and signed velocity.
    func retarget(_ milliseconds: Double, to destination: Double) -> Self {
        let current = at(milliseconds)
        return Self(
            from: current.value, to: destination, velocity: current.velocity,
            stiffness: stiffness, damping: damping, mass: mass
        )
    }
}
