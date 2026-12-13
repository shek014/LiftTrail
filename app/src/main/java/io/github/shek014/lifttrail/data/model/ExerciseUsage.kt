package io.github.shek014.lifttrail.data.model

/**
 * How someone has used an exercise: the number of finished workouts it was done in, and when the
 * latest of them finished, in milliseconds since 1970.
 */
data class ExerciseUsage(val workouts: Int, val lastDoneAt: Long)
