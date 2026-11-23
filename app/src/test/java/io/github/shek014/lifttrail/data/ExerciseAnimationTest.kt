package io.github.shek014.lifttrail.data

import org.junit.Assert.assertEquals
import org.junit.Test
import java.io.File

class ExerciseAnimationTest {
    private fun animations(folder: String) =
        File("src/main/assets/$folder").list().orEmpty()
            .filter { it.endsWith(".gif") }
            .map { it.removeSuffix(".gif") }
            .toSet()

    @Test
    fun everyExerciseHasAnAnimation() {
        val drawings = animations("exercise_media")
        val figures = animations("exercise_figures")
        val borrowed = ExerciseVariations.mapNotNull { variation -> variation.drawing?.let { variation.exercise.id } }.toSet()
        val exercises = (ExerciseCatalog + ExerciseVariations.map { it.exercise }).map { it.id }.toSet()

        val missing = exercises.filter { it !in drawings && it !in figures && it !in borrowed }
        assertEquals("Exercises without an animation", emptyList<String>(), missing)
    }

    @Test
    fun everyFigureBelongsToAnExercise() {
        val exercises = (ExerciseCatalog + ExerciseVariations.map { it.exercise }).map { it.id }.toSet()
        val strays = animations("exercise_figures").filter { it !in exercises }
        assertEquals("Figures for exercises that don't exist", emptyList<String>(), strays)
    }
}
