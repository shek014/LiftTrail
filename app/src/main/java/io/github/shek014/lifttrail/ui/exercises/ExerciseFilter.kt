package io.github.shek014.lifttrail.ui.exercises

import io.github.shek014.lifttrail.data.ExerciseCatalog
import io.github.shek014.lifttrail.data.ExerciseVariations
import io.github.shek014.lifttrail.data.commonRank
import io.github.shek014.lifttrail.data.model.Equipment
import io.github.shek014.lifttrail.data.model.Exercise
import io.github.shek014.lifttrail.data.model.ExerciseUsage
import io.github.shek014.lifttrail.data.model.Muscle
import io.github.shek014.lifttrail.data.model.MuscleGroup

data class ExerciseFilter(
    val query: String = "",
    val group: MuscleGroup? = null,
    val muscle: Muscle? = null,
    val equipment: Equipment? = null,
)

/**
 * Muscle filters only look at primary muscles, so "Triceps" lists pushdowns rather than every press
 * that uses the triceps. Search also looks at secondary muscles.
 *
 * With nothing searched for or filtered by muscle, the list stays in its usual order. Otherwise the
 * best matches come first:
 *  1. Exercises whose main muscle is what was searched for or chosen, or
 *     whose name or equipment matches. So "biceps" lists curls before chin-ups, which work the
 *     biceps but mainly the lats. Then exercises where it's another primary muscle, then a
 *     secondary one.
 *  2. Among equally good matches, the ones done most often and most lately.
 *  3. Then the staple exercises most people do, as listed in CommonExercises.
 */
fun List<Exercise>.filteredBy(
    filter: ExerciseFilter,
    usage: Map<String, ExerciseUsage> = emptyMap(),
    now: Long = System.currentTimeMillis(),
): List<Exercise> {
    val searchWords = filter.query.lowercase().split(' ').filter { it.isNotEmpty() }
    val matches = filter { exercise ->
        val matchesMuscle = when {
            filter.muscle != null -> filter.muscle in exercise.primaryMuscles
            filter.group != null -> exercise.primaryMuscles.any { it.group == filter.group }
            else -> true
        }
        val matchesEquipment = filter.equipment == null || filter.equipment == exercise.equipment
        val searchText = exercise.searchText()
        matchesMuscle && matchesEquipment && searchWords.all { it in searchText }
    }
    if (searchWords.isEmpty() && filter.group == null) return matches
    // sortedWith is stable, so exercises that tie on everything keep their usual order.
    return matches.sortedWith(
        compareBy<Exercise> { it.relevance(searchWords, filter) }
            .thenByDescending { usage[it.id]?.score(now) ?: 0.0 }
            .thenBy { commonRank(it.id) },
    )
}

/** 0 for the best match, 1 when it's another primary muscle, 2 when it's a secondary one. */
private fun Exercise.relevance(searchWords: List<String>, filter: ExerciseFilter): Int {
    val main = mainMuscle()
    val byFilter = when {
        filter.muscle != null -> if (main == filter.muscle) 0 else 1
        filter.group != null -> if (main?.group == filter.group) 0 else 1
        else -> 0
    }
    val bySearch = when {
        searchWords.isEmpty() -> 0
        searchWords.all { it in focusText() } -> 0
        searchWords.all { it in searchText(includeSecondary = false) } -> 1
        else -> 2
    }
    return maxOf(byFilter, bySearch)
}

/**
 * Done more often counts for more, and long ago for less: each workout counts in full for the first
 * few weeks and fades after that, so that what someone does now comes before what they used to do.
 */
private fun ExerciseUsage.score(now: Long): Double {
    val daysAgo = ((now - lastDoneAt).coerceAtLeast(0) / DayMillis).toDouble()
    return workouts / (1 + daysAgo / FadeDays)
}

private const val DayMillis = 24L * 60 * 60 * 1000
private const val FadeDays = 30.0

/**
 * The muscle an exercise mostly works. The database gives back an exercise's muscles in alphabetical
 * order, so for the built-in exercises this comes from their definitions, where it's listed first.
 */
private fun Exercise.mainMuscle(): Muscle? = builtInMainMuscles[id] ?: primaryMuscles.firstOrNull()

private val builtInMainMuscles: Map<String, Muscle> by lazy {
    (ExerciseCatalog + ExerciseVariations.map { it.exercise })
        .mapNotNull { exercise -> exercise.primaryMuscles.firstOrNull()?.let { exercise.id to it } }
        .toMap()
}

/** The name, equipment and main muscle: what the exercise is mostly about. */
private fun Exercise.focusText(): String = buildList {
    addNamesTo(this)
    mainMuscle()?.let { add(it.label); add(it.group.label) }
}.joinToString(" ").lowercase()

private fun Exercise.searchText(includeSecondary: Boolean = true): String = buildList {
    addNamesTo(this)
    primaryMuscles.forEach { add(it.label); add(it.group.label) }
    if (includeSecondary) secondaryMuscles.forEach { add(it.label); add(it.group.label) }
}.joinToString(" ").lowercase()

private fun Exercise.addNamesTo(list: MutableList<String>) {
    list.add(name)
    list.add(name.replace("-", "")) // So that "pullup" finds "Pull-Up".
    list.add(equipment.label)
    if (isCustom) list.add("custom")
}
