package com.zaratech.eim.learner

/** Self-reported practice scheduling; not a competency score. */
object FixedIntervalScheduler {
    const val VERSION = "fixed-interval-v1"
    private const val DAY = 1440L
    val ratings = setOf("Again","Hard","Good","Easy")
    fun minutes(rating: String, prior: Long?, assisted: Boolean): Long {
        require(rating in ratings)
        val priorDays = prior?.let { ((it + DAY / 2) / DAY).coerceIn(1,60) }
        val result = when (rating) {
            "Again" -> 10L
            "Hard" -> DAY
            "Good" -> (priorDays?.times(2)?.coerceAtMost(30) ?: 1) * DAY
            else -> (priorDays?.times(3)?.coerceAtMost(60) ?: 3) * DAY
        }
        return if (assisted) result.coerceAtMost(DAY) else result
    }
}
