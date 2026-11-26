package io.github.shek014.lifttrail.data

import org.junit.Assert.assertEquals
import org.junit.Test
import java.io.File

class ExerciseAnimationTest {
    private val figures = File("src/main/assets/exercise_figures").list().orEmpty()
        .filter { it.endsWith(".gif") }
        .map { it.removeSuffix(".gif") }
        .toSet()
    private val exercises = (ExerciseCatalog + ExerciseVariations.map { it.exercise }).map { it.id }.toSet()

    @Test
    fun everyExerciseHasAnAnimation() {
        assertEquals("Exercises without an animation", emptyList<String>(), exercises.filter { it !in figures })
    }

    // A typo in a file name would silently leave an exercise with no animation.
    @Test
    fun everyFigureBelongsToAnExercise() {
        assertEquals("Figures for exercises that don't exist", emptyList<String>(), figures.filter { it !in exercises })
    }
}
