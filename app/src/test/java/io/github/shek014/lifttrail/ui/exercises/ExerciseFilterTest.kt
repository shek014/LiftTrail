package io.github.shek014.lifttrail.ui.exercises

import io.github.shek014.lifttrail.data.CommonExercises
import io.github.shek014.lifttrail.data.ExerciseCatalog
import io.github.shek014.lifttrail.data.ExerciseVariations
import io.github.shek014.lifttrail.data.model.Equipment
import io.github.shek014.lifttrail.data.model.Exercise
import io.github.shek014.lifttrail.data.model.ExerciseUsage
import io.github.shek014.lifttrail.data.model.Muscle
import io.github.shek014.lifttrail.data.model.MuscleGroup
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ExerciseFilterTest {
    private val bench = Exercise(
        id = "bench",
        name = "Barbell Bench Press",
        equipment = Equipment.Barbell,
        primaryMuscles = listOf(Muscle.MidChest),
        secondaryMuscles = listOf(Muscle.Triceps),
    )
    private val pullUp = Exercise(
        id = "pull_up",
        name = "Pull-Up",
        equipment = Equipment.Bodyweight,
        primaryMuscles = listOf(Muscle.Lats),
        secondaryMuscles = listOf(Muscle.Biceps),
    )
    private val curl = Exercise(
        id = "curl",
        name = "Dumbbell Curl",
        equipment = Equipment.Dumbbell,
        primaryMuscles = listOf(Muscle.Biceps),
    )
    private val all = listOf(bench, pullUp, curl)

    private fun ids(filter: ExerciseFilter) = all.filteredBy(filter).map { it.id }

    @Test
    fun `an empty filter keeps everything`() {
        assertEquals(listOf("bench", "pull_up", "curl"), ids(ExerciseFilter()))
    }

    @Test
    fun `search ignores case and word order`() {
        assertEquals(listOf("bench"), ids(ExerciseFilter(query = "PRESS bench")))
    }

    @Test
    fun `search ignores extra spaces`() {
        assertEquals(listOf("curl"), ids(ExerciseFilter(query = "  dumbbell   curl ")))
    }

    @Test
    fun `search finds hyphenated names with or without the hyphen`() {
        assertEquals(listOf("pull_up"), ids(ExerciseFilter(query = "pull-up")))
        assertEquals(listOf("pull_up"), ids(ExerciseFilter(query = "pull up")))
        assertEquals(listOf("pull_up"), ids(ExerciseFilter(query = "pullup")))
    }

    @Test
    fun `search also looks at secondary muscles`() {
        assertEquals(listOf("curl", "pull_up"), ids(ExerciseFilter(query = "biceps")))
    }

    @Test
    fun `muscle group filter only looks at primary muscles`() {
        assertEquals(listOf("curl"), ids(ExerciseFilter(group = MuscleGroup.Biceps)))
    }

    @Test
    fun `muscle filter only looks at primary muscles`() {
        assertEquals(emptyList<String>(), ids(ExerciseFilter(muscle = Muscle.Triceps)))
        assertEquals(listOf("bench"), ids(ExerciseFilter(muscle = Muscle.MidChest)))
    }

    @Test
    fun `specific muscle wins over its group`() {
        assertEquals(
            emptyList<String>(),
            ids(ExerciseFilter(group = MuscleGroup.Triceps, muscle = Muscle.Triceps)),
        )
    }

    @Test
    fun `equipment filter matches exactly`() {
        assertEquals(listOf("curl"), ids(ExerciseFilter(equipment = Equipment.Dumbbell)))
    }

    @Test
    fun `all filters have to match together`() {
        assertEquals(
            emptyList<String>(),
            ids(ExerciseFilter(query = "curl", equipment = Equipment.Barbell)),
        )
    }

    @Test
    fun `search lists primary muscle matches before secondary ones`() {
        val pushdown = Exercise("pushdown", "Triceps Pushdown", Equipment.Cable, listOf(Muscle.Triceps))
        val dip = Exercise("dip", "Bench Dip", Equipment.Bodyweight, listOf(Muscle.Triceps))
        val press = Exercise("press", "Arnold Press", Equipment.Dumbbell, listOf(Muscle.FrontDelts), listOf(Muscle.Triceps))

        val found = listOf(press, dip, bench, pushdown).filteredBy(ExerciseFilter(query = "tricep")).map { it.id }

        assertEquals(listOf("dip", "pushdown", "press", "bench"), found)
    }

    // ---- Ranking ----

    private val catalog = (ExerciseCatalog + ExerciseVariations.map { it.exercise }).distinctBy { it.id }
    private val day = 24L * 60 * 60 * 1000
    private val now = 1_000 * day

    @Test
    fun `searching a muscle lists the exercises that mainly work it first`() {
        val results = catalog.filteredBy(ExerciseFilter(query = "bicep"), now = now).map { it.id }
        assertEquals(listOf("dumbbell_curl", "barbell_curl", "hammer_curl"), results.take(3))
        val lastCurl = results.indexOfLast { id -> catalog.first { it.id == id }.primaryMuscles.first() == Muscle.Biceps }
        assertTrue("Chin-ups come after every curl", results.indexOf("chin_up") > lastCurl)
        assertTrue("Assisted chin-ups come after every curl", results.indexOf("assisted_chin_up") > lastCurl)
    }

    @Test
    fun `the main muscle comes from the exercise's definition, whatever order the database gives`() {
        val fromDatabase = catalog.map { it.copy(primaryMuscles = it.primaryMuscles.sortedBy { muscle -> muscle.label }) }
        val results = fromDatabase.filteredBy(ExerciseFilter(query = "bicep"), now = now).map { it.id }
        assertEquals("dumbbell_curl", results.first())
        assertTrue(results.indexOf("chin_up") > results.indexOf("band_curl"))
    }

    @Test
    fun `filtering by a muscle group also lists its main exercises first`() {
        val results = catalog.filteredBy(ExerciseFilter(group = MuscleGroup.Biceps), now = now).map { it.id }
        assertEquals("dumbbell_curl", results.first())
    }

    @Test
    fun `searching a muscle group name finds its exercises`() {
        val results = catalog.filteredBy(ExerciseFilter(query = "back"), now = now).map { it.id }
        assertTrue("lat_pulldown" in results)
        assertEquals("pull_up", results.first())
    }

    @Test
    fun `exercises someone does come before ones they don't`() {
        val usage = mapOf("concentration_curl" to ExerciseUsage(workouts = 6, lastDoneAt = now - 2 * day))
        val results = catalog.filteredBy(ExerciseFilter(query = "biceps"), usage, now).map { it.id }
        assertEquals("concentration_curl", results.first())
    }

    @Test
    fun `what someone does now comes before what they did long ago`() {
        val usage = mapOf(
            "preacher_curl" to ExerciseUsage(workouts = 8, lastDoneAt = now - 400 * day),
            "cable_curl" to ExerciseUsage(workouts = 4, lastDoneAt = now - 3 * day),
        )
        val results = catalog.filteredBy(ExerciseFilter(query = "biceps"), usage, now).map { it.id }
        assertEquals(listOf("cable_curl", "preacher_curl"), results.take(2))
    }

    @Test
    fun `history doesn't lift an exercise above better matches`() {
        val usage = mapOf("chin_up" to ExerciseUsage(workouts = 50, lastDoneAt = now - day))
        val results = catalog.filteredBy(ExerciseFilter(query = "biceps"), usage, now).map { it.id }
        assertTrue(results.indexOf("chin_up") > results.indexOf("band_curl"))
    }

    @Test
    fun `the common exercises are all in the catalog`() {
        val ids = catalog.map { it.id }.toSet()
        assertEquals(emptyList<String>(), CommonExercises.filter { it !in ids })
    }
}
